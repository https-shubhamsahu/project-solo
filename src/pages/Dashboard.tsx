import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { quests, questsLoading, dungeons } = useGame();

    const rank = user?.rank || 'E';
    const level = user?.level || 1;
    const xp = user?.xp || 0;
    const xpToNext = user?.xpToNextLevel || 100;
    const xpPct = Math.min((xp / xpToNext) * 100, 100);
    
    const stats = {
        STR: user?.stats?.strength || 10,
        INT: user?.stats?.focus || 10,
        AGI: user?.stats?.agility || 10,
        VIT: user?.stats?.stamina || 10,
        SEN: 10
    };

    const dailyQuests = quests.filter(q => q.type === 'DAILY').slice(0, 3);
    const activeGate = dungeons.length > 0 ? dungeons[0] : null;

    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* STATUS HEADER */}
                <div className="system-panel p-6 shadow-glow-primary">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="text-secondary tracking-widest text-xs uppercase mb-1">Hunter Status</div>
                            <h2 className="text-3xl font-heading font-bold text-white tracking-widest uppercase shadow-sm">{user?.name || 'SUNG JIN WOO'}</h2>
                            <div className="text-sm text-primary mt-1 font-bold">CLASS: <span className="text-gray-400 font-normal">NONE</span></div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs text-gray-500 uppercase tracking-widest">Level</div>
                            <div className="text-4xl font-heading font-bold text-primary">{level}</div>
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <span className="text-danger font-bold border border-danger px-2 py-0.5 rounded-sm text-xs">{rank}-RANK</span>
                        </div>
                        <div className="text-xs font-bold text-secondary">{xp} / {xpToNext} XP</div>
                    </div>
                    
                    <div className="h-2 w-full bg-black border border-white/10 rounded-none overflow-hidden relative">
                        <motion.div initial={{width:0}} animate={{width:`${xpPct}%`}} className="absolute top-0 left-0 h-full bg-secondary shadow-glow-primary" />
                    </div>
                </div>

                {/* ATTRIBUTES GRID */}
                <div className="system-panel p-6">
                    <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 border-b border-primary/30 pb-2">Attributes</h3>
                    <div className="grid grid-cols-5 gap-2 text-center">
                        {[
                            { label: 'STR', val: stats.STR, color: 'text-danger' },
                            { label: 'VIT', val: stats.VIT, color: 'text-success' },
                            { label: 'AGI', val: stats.AGI, color: 'text-warning' },
                            { label: 'INT', val: stats.INT, color: 'text-secondary' },
                            { label: 'SEN', val: stats.SEN, color: 'text-purple-400' }
                        ].map(stat => (
                            <div key={stat.label} className="bg-black border border-white/5 p-2 flex flex-col items-center justify-center">
                                <div className={`text-xl font-heading font-bold ${stat.color}`}>{stat.val}</div>
                                <div className="text-[10px] text-gray-500 tracking-widest mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* DAILY QUESTS PREVIEW */}
                <div className="system-panel p-6">
                    <div className="flex justify-between items-center mb-4 border-b border-warning/30 pb-2">
                        <h3 className="text-lg font-heading font-bold text-warning tracking-widest uppercase">System Quests</h3>
                        <button onClick={() => navigate('/quests')} className="text-xs text-warning hover:text-white uppercase tracking-widest">View All</button>
                    </div>
                    <div className="space-y-3">
                        {questsLoading ? <div className="animate-pulse h-10 bg-white/5" /> : dailyQuests.map(quest => (
                            <div key={quest.id} className="flex flex-col p-3 bg-black border border-white/10 relative">
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 border ${quest.completed ? 'bg-primary border-primary' : 'border-gray-500'} flex items-center justify-center`}>
                                        {quest.completed && <div className="w-2 h-2 bg-black" />}
                                    </div>
                                    <div className={`font-bold uppercase tracking-wide text-sm ${quest.completed ? 'text-gray-600 line-through' : 'text-gray-200'}`}>{quest.title}</div>
                                </div>
                                <div className="text-xs mt-2 pl-7 font-heading text-primary">REWARD: +{quest.xpReward} XP</div>
                            </div>
                        ))}
                        {dailyQuests.length === 0 && <div className="text-gray-500 text-sm">NO ACTIVE QUESTS DETECTED.</div>}
                    </div>
                </div>

                {/* BUFFS & DUNGEONS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="system-panel p-6">
                        <h3 className="text-lg font-heading font-bold text-success tracking-widest uppercase mb-4 border-b border-success/30 pb-2">Active Buffs</h3>
                        <div className="space-y-2">
                            <div className="p-2 border border-white/5 bg-black flex justify-between items-center">
                                <span className="text-sm">Lone Wolf Title</span>
                                <span className="text-success text-xs font-bold">+10% XP</span>
                            </div>
                            <div className="p-2 border border-white/5 bg-black flex justify-between items-center">
                                <span className="text-sm">Muscular Hypertrophy</span>
                                <span className="text-success text-xs font-bold">STR Multiplier x1.2</span>
                            </div>
                        </div>
                    </div>

                    <div className="system-panel p-6 border-danger/50">
                        <h3 className="text-lg font-heading font-bold text-danger tracking-widest uppercase mb-4 border-b border-danger/30 pb-2">Available Gates</h3>
                        {activeGate ? (
                            <div className="p-4 bg-danger/10 border border-danger shadow-glow-danger flex flex-col items-center text-center cursor-pointer hover:bg-danger/20 transition-all" onClick={() => navigate('/dungeon')}>
                                <div className="text-danger font-heading font-bold tracking-widest mb-1">E-RANK GATE</div>
                                <div className="text-xs text-gray-300">{activeGate.name}</div>
                                <div className="mt-3 text-[10px] text-danger uppercase animate-pulse">Enter</div>
                            </div>
                        ) : (
                            <div className="text-gray-500 text-sm">NO GATES DETECTED.</div>
                        )}
                    </div>
                </div>

            </motion.div>
        </div>
    );
};

export default Dashboard;
