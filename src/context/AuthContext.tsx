import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
    id: string;
    name: string;
    username: string;
    email: string;
    avatar: number;
    rank: string;
    level: number;
    xp: number;
    xpToNextLevel: number;
    stats: {
        strength: number;
        agility: number;
        stamina: number;
        focus: number;
    };
    streak: {
        current: number;
        best: number;
    };
    titles: string[];
    isEmailVerified: boolean;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (token: string, userData: User) => void;
    logout: () => void;
    updateUser: (userData: Partial<User>) => void;
    isAuthenticated: boolean;
}

const DEFAULT_USER: User = {
    id: "local-player-001",
    name: "System Player",
    username: "Hunter_01",
    email: "system@arise.ai",
    avatar: 1,
    rank: "E-Rank",
    level: 1,
    xp: 0,
    xpToNextLevel: 1000,
    stats: {
        strength: 10,
        agility: 10,
        stamina: 10,
        focus: 10
    },
    streak: {
        current: 0,
        best: 0
    },
    titles: ["The Awakened"],
    isEmailVerified: true
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('userData');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error('Failed to parse stored user data:', e);
                setUser(DEFAULT_USER);
            }
        } else {
            // First time loading - set the default local user
            setUser(DEFAULT_USER);
            localStorage.setItem('userData', JSON.stringify(DEFAULT_USER));
        }
        setLoading(false);
    }, []);

    const login = (token: string, userData: User) => {
        // Unused in local-only mode, but kept for interface matching
        localStorage.setItem('userData', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        // Reset progress locally
        localStorage.removeItem('userData');
        localStorage.removeItem('local_quests');
        localStorage.removeItem('local_dungeons');
        setUser(DEFAULT_USER);
        localStorage.setItem('userData', JSON.stringify(DEFAULT_USER));
        window.location.href = '/';
    };

    const updateUser = (userData: Partial<User>) => {
        setUser(prev => {
            if (!prev) return prev;
            const updatedUser = { ...prev, ...userData };
            localStorage.setItem('userData', JSON.stringify(updatedUser));
            return updatedUser;
        });
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            logout,
            updateUser,
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
