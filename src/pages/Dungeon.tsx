import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { useNavigate } from 'react-router-dom';
import { Skull, Clock, Target } from 'lucide-react';

const Dungeon = () => {
    const { dungeons } = useGame();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* SYSTEM HEADER */}
                <div className="border-b border-white/10 pb-4 mb-6">
                    <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase text-shadow-sm">System Gates</h1>
                    <p className="text-sm text-gray-500 tracking-wider">DETECTED DUNGEON BREAKS</p>
                </div>

                {/* GATES GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    
                    {/* STANDARD BLUE GATE (Mock active logic) */}
                    <motion.div whileHover={{scale: 1.02}} className="system-panel p-6 bg-secondary/5 border-secondary shadow-glow-primary cursor-pointer relative overflow-hidden group" onClick={() => navigate('/active-dungeon')}>
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/20 rounded-full blur-[40px] group-hover:bg-secondary/40 transition-colors" />
                        
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div>
                                <div className="text-secondary tracking-widest text-xs uppercase mb-1 font-bold border border-secondary px-2 py-0.5 inline-block">D-RANK GATE</div>
                                <h3 className="text-xl font-heading font-bold text-white tracking-widest uppercase mt-2">Goblin Nest</h3>
                            </div>
                            <div className="text-secondary animate-pulse opacity-50">
                                <Target size={32} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-6 relative z-10">
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <Clock size={16} className="text-secondary" />
                                <span>30 Mins Limit</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <Skull size={16} className="text-secondary" />
                                <span>15 Enemies</span>
                            </div>
                        </div>

                        <button className="w-full mt-6 py-3 bg-secondary text-black font-heading font-bold tracking-widest uppercase group-hover:bg-white transition-colors">
                            Enter Gate
                        </button>
                    </motion.div>

                    {/* RED GATE (Danger) */}
                    <motion.div whileHover={{scale: 1.02}} className="system-panel p-6 bg-danger/5 border-danger shadow-glow-danger cursor-pointer relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-danger/20 rounded-full blur-[40px] group-hover:bg-danger/40 transition-colors" />
                        
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div>
                                <div className="text-danger tracking-widest text-xs uppercase mb-1 font-bold border border-danger px-2 py-0.5 inline-block">A-RANK <span className="text-white">RED GATE</span></div>
                                <h3 className="text-xl font-heading font-bold text-white tracking-widest uppercase mt-2">Ice Elf Territory</h3>
                            </div>
                            <div className="text-danger animate-pulse">
                                <Skull size={32} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-6 relative z-10">
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <Clock size={16} className="text-danger" />
                                <span>NO TIME LIMIT</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <Skull size={16} className="text-danger" />
                                <span>??? Enemies</span>
                            </div>
                        </div>

                        <button className="w-full mt-6 py-3 bg-transparent border border-danger text-danger font-heading font-bold tracking-widest uppercase hover:bg-danger hover:text-black transition-colors" disabled>
                            LEVEL TOO LOW
                        </button>
                    </motion.div>

                </div>

                {/* DUNGEONS FROM DB (if any dynamic ones exist) */}
                {dungeons.length > 0 && (
                    <div className="mt-8">
                        <h3 className="text-sm font-heading font-bold text-gray-500 tracking-widest uppercase mb-4">Dynamically Generated Custom Gates</h3>
                        <div className="space-y-3">
                            {dungeons.map(d => (
                                <div key={d._id || d.id} className="system-panel p-4 bg-black border-white/10 flex justify-between items-center cursor-pointer hover:border-primary/50" onClick={() => navigate('/active-dungeon')}>
                                    <div>
                                        <div className="font-heading font-bold text-white uppercase tracking-widest">{d.name}</div>
                                        <div className="text-xs text-secondary tracking-widest mt-1">REWARD MULTIPLIER: {d.xpMultiplier}x</div>
                                    </div>
                                    <button className="text-xs text-primary font-bold tracking-widest uppercase border border-primary px-3 py-1 hover:bg-primary hover:text-black">Enter</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </motion.div>
        </div>
    );
};

export default Dungeon;
