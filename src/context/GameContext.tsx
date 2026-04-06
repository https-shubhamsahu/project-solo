import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { questAPI, dungeonAPI } from '../services/api';
import { useAuth } from './AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface StatReward {
    strength?: number;
    agility?:  number;
    stamina?:  number;
    focus?:    number;
}

export interface Quest {
    id: string;
    title: string;
    description: string;
    type: 'DAILY' | 'WEEKLY' | 'PENALTY' | 'SPECIAL';
    difficulty: string;
    xpReward: number;
    statReward: StatReward;
    completed: boolean;
    completedAt?: string | null;
}

export interface Dungeon {
    id: string;
    _id?: string;
    name: string;
    description: string;
    rank: string;
    exercises: { name: string; sets: number; reps: string; restSeconds: number }[];
    xpReward: number;
    xpMultiplier?: number;
    statReward: StatReward;
    estimatedMinutes: number;
    clearCount: number;
}

interface GameContextType {
    quests:       Quest[];
    dungeons:     Dungeon[];
    questsLoading:   boolean;
    dungeonsLoading: boolean;
    completeQuest:  (id: string) => Promise<void>;
    clearDungeon:   (id: string, timeSpentMinutes?: number) => Promise<void>;
    clearCustomDungeon: (name: string, xpReward: number, stats: any[]) => Promise<void>;
    refreshQuests:  () => Promise<void>;
    refreshDungeons:() => Promise<void>;
    lastXpGained:   number | null;
    lastAction:     string | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, updateUser } = useAuth();

    const [quests,          setQuests]          = useState<Quest[]>([]);
    const [dungeons,        setDungeons]        = useState<Dungeon[]>([]);
    const [questsLoading,   setQuestsLoading]   = useState(false);
    const [dungeonsLoading, setDungeonsLoading] = useState(false);
    const [lastXpGained,    setLastXpGained]    = useState<number | null>(null);
    const [lastAction,      setLastAction]      = useState<string | null>(null);

    // ── Fetch quests ─────────────────────────────────────────────────────────
    const refreshQuests = useCallback(async () => {
        if (!isAuthenticated) return;
        setQuestsLoading(true);
        try {
            const res = await questAPI.getQuests();
            setQuests(res.data.quests || []);
        } catch (err) {
            console.error('Failed to load quests:', err);
        } finally {
            setQuestsLoading(false);
        }
    }, [isAuthenticated]);

    // ── Fetch dungeons ────────────────────────────────────────────────────────
    const refreshDungeons = useCallback(async () => {
        if (!isAuthenticated) return;
        setDungeonsLoading(true);
        try {
            const res = await dungeonAPI.getDungeons();
            setDungeons(res.data.dungeons || []);
        } catch (err) {
            console.error('Failed to load dungeons:', err);
        } finally {
            setDungeonsLoading(false);
        }
    }, [isAuthenticated]);

    // Load on mount / auth change
    useEffect(() => {
        if (isAuthenticated) {
            refreshQuests();
            refreshDungeons();
        }
    }, [isAuthenticated, refreshQuests, refreshDungeons]);

    // ── Complete a quest ──────────────────────────────────────────────────────
    const completeQuest = useCallback(async (id: string) => {
        try {
            const res = await questAPI.completeQuest(id);
            const { user: updatedUser, xpGained, message } = res.data;

            // Optimistically mark completed in UI
            setQuests(prev =>
                prev.map(q => q.id === id ? { ...q, completed: true, completedAt: new Date().toISOString() } : q)
            );

            // Bubble updated user stats up to AuthContext
            updateUser(updatedUser);

            setLastXpGained(xpGained);
            setLastAction(message);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to complete quest';
            throw new Error(msg);
        }
    }, [updateUser]);

    // ── Clear a dungeon ───────────────────────────────────────────────────────
    const clearDungeon = useCallback(async (id: string, timeSpentMinutes?: number) => {
        try {
            const res = await dungeonAPI.clearDungeon(id, timeSpentMinutes);
            const { user: updatedUser, xpGained, message } = res.data;

            // Increment clear count in UI
            setDungeons(prev =>
                prev.map(d => d.id === id ? { ...d, clearCount: d.clearCount + 1 } : d)
            );

            updateUser(updatedUser);

            setLastXpGained(xpGained);
            setLastAction(message);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to clear dungeon';
            throw new Error(msg);
        }
    }, [updateUser]);

    // ── Clear a custom dungeon ────────────────────────────────────────────────
    const clearCustomDungeon = useCallback(async (name: string, xpReward: number, stats: any[]) => {
        try {
            const res = await dungeonAPI.clearCustomDungeon({ name, xpReward, stats });
            const { user: updatedUser, xpGained, message } = res.data;

            updateUser(updatedUser);

            setLastXpGained(xpGained);
            setLastAction(message);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to clear custom dungeon';
            throw new Error(msg);
        }
    }, [updateUser]);

    return (
        <GameContext.Provider value={{
            quests, dungeons,
            questsLoading, dungeonsLoading,
            completeQuest, clearDungeon, clearCustomDungeon,
            refreshQuests, refreshDungeons,
            lastXpGained, lastAction
        }}>
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error('useGame must be used within a GameProvider');
    return context;
};
