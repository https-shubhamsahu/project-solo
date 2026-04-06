import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Crown, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Guilds = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-background p-4 flex items-center justify-center font-sans text-gray-200">
            <motion.div initial={{opacity:0, scale: 0.95}} animate={{opacity:1, scale: 1}} className="max-w-md w-full system-panel p-8 text-center border-primary/50 shadow-glow-primary relative overflow-hidden">
                
                {/* Visual Effect Backdrop */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

                <div className="relative z-10">
                    <div className="w-24 h-24 mx-auto border-2 border-primary border-dashed rounded-full flex items-center justify-center mb-6 bg-black relative">
                        <Shield className="text-primary w-12 h-12 absolute" />
                        <motion.div animate={{rotate: 360}} transition={{duration: 10, repeat: Infinity, ease: "linear"}} className="w-full h-full border-t-2 border-primary rounded-full absolute top-0 left-0" />
                    </div>

                    <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase mb-3">Guild System</h1>
                    <div className="text-xs text-primary font-bold tracking-widest uppercase mb-6 px-3 py-1 border border-primary/30 inline-block bg-primary/10">Premium Feature</div>

                    <p className="text-sm text-gray-400 mb-8 leading-relaxed max-w-sm mx-auto">
                        To found or join a Hunter Guild, you must elevate your clearance level. Gain access to the global leaderboard, cooperative raids, and ally tracking.
                    </p>

                    <div className="space-y-3 mb-8 text-left">
                        {[
                            { icon: Users, text: 'Create & manage your own Guild' },
                            { icon: Shield, text: 'Participate in Global Raid Bosses' },
                            { icon: Crown, text: 'Climb the Global Hunter Leaderboard' }
                        ].map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 border border-white/5 bg-black">
                                <feature.icon size={16} className="text-secondary" />
                                <span className="text-sm text-gray-300 font-heading tracking-wider">{feature.text}</span>
                            </div>
                        ))}
                    </div>

                    <button 
                        onClick={() => navigate('/store')}
                        className="btn-primary w-full flex items-center justify-center gap-2 group"
                    >
                        UPGRADE TO PRO <ChevronRight className="group-hover:translate-x-1 transition-transform" size={18} />
                    </button>
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="mt-4 text-xs font-heading text-gray-500 hover:text-white uppercase tracking-widest transition-colors"
                    >
                        Return to System
                    </button>
                </div>

            </motion.div>
        </div>
    );
};

export default Guilds;
