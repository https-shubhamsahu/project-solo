import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import type { User } from './AuthContext';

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

const DEFAULT_QUESTS: Quest[] = [
    { id: 'q1', title: '100 Push-ups', description: 'Upper body strength', type: 'DAILY', difficulty: 'D', xpReward: 200, statReward: { strength: 1 }, completed: false },
    { id: 'q2', title: '100 Squats', description: 'Lower body foundation', type: 'DAILY', difficulty: 'D', xpReward: 200, statReward: { stamina: 1 }, completed: false },
    { id: 'q3', title: '10km Run', description: 'Endurance testing', type: 'DAILY', difficulty: 'C', xpReward: 500, statReward: { stamina: 3, agility: 1 }, completed: false }
];

const DEFAULT_DUNGEONS: Dungeon[] = [
    { id: 'd1', _id: 'd1', name: 'Goblin Nest', description: 'Low threat level. Good for beginners.', rank: 'E', exercises: [], xpReward: 600, xpMultiplier: 1.0, statReward: { strength: 1, agility: 1 }, estimatedMinutes: 30, clearCount: 0 },
    { id: 'd2', _id: 'd2', name: 'Ice Elf Territory', description: 'Beware the cold.', rank: 'C', exercises: [], xpReward: 1200, xpMultiplier: 1.5, statReward: { agility: 3, focus: 2 }, estimatedMinutes: 45, clearCount: 0 }
];

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
    const { user, updateUser, isAuthenticated } = useAuth();

    const [quests,          setQuests]          = useState<Quest[]>([]);
    const [dungeons,        setDungeons]        = useState<Dungeon[]>([]);
    const [questsLoading,   setQuestsLoading]   = useState(false);
    const [dungeonsLoading, setDungeonsLoading] = useState(false);
    const [lastXpGained,    setLastXpGained]    = useState<number | null>(null);
    const [lastAction,      setLastAction]      = useState<string | null>(null);

    const refreshQuests = useCallback(async () => {
        setQuestsLoading(true);
        const stored = localStorage.getItem('local_quests');
        if (stored) {
            setQuests(JSON.parse(stored));
        } else {
            setQuests(DEFAULT_QUESTS);
            localStorage.setItem('local_quests', JSON.stringify(DEFAULT_QUESTS));
        }
        setQuestsLoading(false);
    }, []);

    const refreshDungeons = useCallback(async () => {
        setDungeonsLoading(true);
        const stored = localStorage.getItem('local_dungeons');
        if (stored) {
            setDungeons(JSON.parse(stored));
        } else {
            setDungeons(DEFAULT_DUNGEONS);
            localStorage.setItem('local_dungeons', JSON.stringify(DEFAULT_DUNGEONS));
        }
        setDungeonsLoading(false);
    }, []);

    useEffect(() => {
        refreshQuests();
        refreshDungeons();
    }, [refreshQuests, refreshDungeons]);

    // Local leveling logic matching the backend math
    const calculateNewLevelAndXp = (currentUser: User, gainedXp: number): Partial<User> => {
        let { level, xp, xpToNextLevel } = currentUser;
        xp += gainedXp;
        while (xp >= xpToNextLevel) {
            xp -= xpToNextLevel;
            level++;
            xpToNextLevel = Math.floor(1000 * Math.pow(1.2, level - 1));
        }
        return { level, xp, xpToNextLevel };
    };

    const completeQuest = useCallback(async (id: string) => {
        if (!user) return;
        const targetQuest = quests.find(q => q.id === id);
        if (!targetQuest || targetQuest.completed) return;

        // Optimistically update
        const updatedQuests = quests.map(q => q.id === id ? { ...q, completed: true, completedAt: new Date().toISOString() } : q);
        setQuests(updatedQuests);
        localStorage.setItem('local_quests', JSON.stringify(updatedQuests));

        // Update User stats
        let newStrength = (user.stats?.strength || 10) + (targetQuest.statReward.strength || 0);
        let newAgility = (user.stats?.agility || 10) + (targetQuest.statReward.agility || 0);
        let newStamina = (user.stats?.stamina || 10) + (targetQuest.statReward.stamina || 0);
        let newFocus = (user.stats?.focus || 10) + (targetQuest.statReward.focus || 0);

        const levelUpdates = calculateNewLevelAndXp(user, targetQuest.xpReward);
        
        updateUser({
            ...levelUpdates,
            stats: { strength: newStrength, agility: newAgility, stamina: newStamina, focus: newFocus }
        });

        setLastXpGained(targetQuest.xpReward);
        setLastAction(`Completed Quest: ${targetQuest.title}`);
    }, [user, quests, updateUser]);

    const clearDungeon = useCallback(async (id: string, timeSpentMinutes?: number) => {
        if (!user) return;
        const targetDungeon = dungeons.find(d => d.id === id || d._id === id);
        if (!targetDungeon) return;

        const updatedDungeons = dungeons.map(d => d.id === id || d._id === id ? { ...d, clearCount: d.clearCount + 1 } : d);
        setDungeons(updatedDungeons);
        localStorage.setItem('local_dungeons', JSON.stringify(updatedDungeons));

        // Update User stats
        let newStrength = (user.stats?.strength || 10) + (targetDungeon.statReward.strength || 0);
        let newAgility = (user.stats?.agility || 10) + (targetDungeon.statReward.agility || 0);
        let newStamina = (user.stats?.stamina || 10) + (targetDungeon.statReward.stamina || 0);
        let newFocus = (user.stats?.focus || 10) + (targetDungeon.statReward.focus || 0);

        const totalXp = Math.floor(targetDungeon.xpReward * (targetDungeon.xpMultiplier || 1));
        const levelUpdates = calculateNewLevelAndXp(user, totalXp);

        updateUser({
            ...levelUpdates,
            stats: { strength: newStrength, agility: newAgility, stamina: newStamina, focus: newFocus }
        });

        setLastXpGained(totalXp);
        setLastAction(`Cleared Dungeon: ${targetDungeon.name}`);
    }, [user, dungeons, updateUser]);

    const clearCustomDungeon = useCallback(async (name: string, xpReward: number, stats: any[]) => {
        if (!user) return;

        const levelUpdates = calculateNewLevelAndXp(user, xpReward);
        updateUser(levelUpdates);

        setLastXpGained(xpReward);
        setLastAction(`Cleared Custom Routine: ${name}`);
    }, [user, updateUser]);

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
