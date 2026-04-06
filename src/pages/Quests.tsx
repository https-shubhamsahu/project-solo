import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { AlertTriangle, Plus, Dumbbell } from 'lucide-react';

const Quests = () => {
    const { quests, questsLoading } = useGame();
    const [focus, setFocus] = useState('PUSH');
    const [customQuest, setCustomQuest] = useState('');

    const systemQuests = quests.filter(q => q.type === 'DAILY' && !q.completed);
    
    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* WARNING BANNER */}
                <div className="bg-danger/20 border border-danger p-3 shadow-glow-danger flex items-start gap-3 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-danger" />
                    <AlertTriangle className="text-danger flex-shrink-0 mt-0.5" size={20} />
                    <div>
                        <div className="font-heading font-bold text-danger tracking-widest uppercase">System Warning</div>
                        <div className="text-xs text-danger/80 mt-1">Failure to complete the daily system quests will result in a penalty zone assignment.</div>
                    </div>
                </div>

                {/* FILTER HEADER */}
                <div className="flex justify-between items-end border-b border-primary/30 pb-4">
                    <div>
                        <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase text-shadow-sm">System Quests</h1>
                        <p className="text-sm text-gray-500 tracking-wider">DAILY TRAINING LOG</p>
                    </div>
                    <select 
                        value={focus} 
                        onChange={(e) => setFocus(e.target.value)}
                        className="bg-black border border-primary/50 text-primary font-heading font-bold px-3 py-1 outline-none uppercase tracking-widest"
                    >
                        <option value="PUSH">Focus: Push</option>
                        <option value="PULL">Focus: Pull</option>
                        <option value="LEGS">Focus: Legs</option>
                        <option value="REST">Focus: Rest</option>
                    </select>
                </div>

                {/* SYSTEM QUESTS GENERATED */}
                <div className="space-y-4">
                    <h3 className="text-lg font-heading font-bold text-secondary tracking-widest uppercase">Target Focus Quests</h3>
                    
                    {questsLoading ? <div className="h-20 bg-white/5 animate-pulse border border-white/10" /> : (
                        systemQuests.length > 0 ? systemQuests.map((quest, idx) => (
                            <motion.div key={quest.id} initial={{x: -20, opacity: 0}} animate={{x: 0, opacity: 1}} transition={{delay: idx * 0.1}} className="system-panel p-5 bg-black hover:bg-white/5 transition-colors cursor-pointer border-secondary/30">
                                <div className="flex justify-between items-start">
                                    <div className="flex gap-3">
                                        <div className="w-10 h-10 border border-secondary flex items-center justify-center text-secondary bg-secondary/10">
                                            <Dumbbell size={20} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white tracking-widest uppercase">{quest.title}</div>
                                            <div className="text-xs text-secondary mt-1">TARGET STAT: {focus === 'PUSH' ? 'STR' : focus === 'LEGS' ? 'AGI' : 'VIT'}</div>
                                            <div className="text-sm text-gray-400 mt-2">{quest.description}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-gray-500 uppercase tracking-widest">Reward</div>
                                        <div className="text-sm font-bold text-primary">+{quest.xpReward} XP</div>
                                    </div>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="text-gray-500">NO SYSTEM QUESTS CURRENTLY ACTIVE.</div>
                        )
                    )}
                </div>

                {/* CUSTOM ROUTINE */}
                <div className="system-panel p-6 mt-8">
                    <h3 className="text-lg font-heading font-bold text-warning tracking-widest uppercase mb-4">Custom Routine Input</h3>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Register new external exercise..." 
                            value={customQuest}
                            onChange={(e) => setCustomQuest(e.target.value)}
                            className="flex-1 bg-black border border-white/20 px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-warning/50 font-sans text-sm"
                        />
                        <button 
                            className="bg-warning/20 border border-warning text-warning px-6 font-heading font-bold tracking-widest uppercase hover:bg-warning hover:text-black transition-colors flex items-center justify-center"
                            onClick={() => {
                                if (customQuest) {
                                    // Normally calls addCustomDungeon or a custom quest API
                                    setCustomQuest('');
                                }
                            }}
                        >
                            <Plus size={20} /> Add
                        </button>
                    </div>
                </div>

            </motion.div>
        </div>
    );
};

export default Quests;
