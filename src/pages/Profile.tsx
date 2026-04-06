import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LogOut, Settings, Palette, Trophy, Shield, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('STATS');

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const stats = {
        availablePoints: 5,
        reqNextRank: 'Clear 10 C-Rank Gates',
        attributes: [
            { name: 'STR', val: user?.stats?.strength || 10, buff: '+10% Damage Output' },
            { name: 'VIT', val: user?.stats?.stamina || 10, buff: '+5% Health Regen' },
            { name: 'AGI', val: user?.stats?.agility || 10, buff: '+15% Dodge Chance' },
            { name: 'INT', val: user?.stats?.focus || 10, buff: '+20% Mana' },
            { name: 'SEN', val: 10, buff: '+5% Gold Multiplier' }
        ]
    };

    const achievements = [
        { name: 'Wolf Slayer', progress: 100, max: 100 },
        { name: 'Iron Body', progress: 45, max: 100 },
        { name: 'Shadow Walker', progress: 10, max: 50 },
    ];

    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* HEADER */}
                <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase text-shadow-sm">System Profile</h1>
                        <p className="text-sm text-gray-500 tracking-wider">HUNTER DATA & CONFIGURATION</p>
                    </div>
                </div>

                {/* TABS */}
                <div className="flex gap-2 mb-6">
                    {['STATS', 'STYLE', 'SETTINGS'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 font-heading font-bold tracking-widest uppercase transition-all border ${
                                activeTab === tab 
                                ? 'bg-primary/20 text-primary border-primary shadow-glow-primary' 
                                : 'bg-black text-gray-500 border-white/10 hover:border-gray-400'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* STATS VIEW */}
                {activeTab === 'STATS' && (
                    <div className="space-y-6">
                        {/* OVERVIEW */}
                        <div className="system-panel p-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <div className="text-xs text-secondary tracking-widest uppercase font-bold">Unallocated Points</div>
                                    <div className="text-3xl font-heading font-bold text-secondary text-shadow-sm">{stats.availablePoints}</div>
                                </div>
                                <button className="btn-secondary !py-2 !px-4 text-xs">Distribute</button>
                            </div>
                            <div className="border border-danger/30 bg-danger/10 p-3 flex justify-between items-center">
                                <span className="text-sm text-danger font-heading tracking-widest uppercase">Rank Up Requirement</span>
                                <span className="text-xs text-danger font-bold">{stats.reqNextRank}</span>
                            </div>
                        </div>

                        {/* ATTRIBUTES */}
                        <div className="system-panel p-6">
                            <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 border-b border-primary/30 pb-2">Attribute Breakdown</h3>
                            <div className="space-y-3">
                                {stats.attributes.map(attr => (
                                    <div key={attr.name} className="flex items-center justify-between p-3 bg-black border border-white/5">
                                        <div className="flex items-center gap-4 w-1/3">
                                            <div className="text-primary font-heading font-bold tracking-widest text-lg">{attr.name}</div>
                                            <div className="text-white font-bold">{attr.val}</div>
                                        </div>
                                        <div className="text-gray-400 text-xs w-2/3 text-right">Buff: {attr.buff}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ACHIEVEMENTS */}
                        <div className="system-panel p-6">
                            <h3 className="text-lg font-heading font-bold text-warning tracking-widest uppercase mb-4 border-b border-warning/30 pb-2">Milestones</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {achievements.map(ach => (
                                    <div key={ach.name} className="p-4 bg-black border border-white/10 group hover:border-warning/50">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="font-heading font-bold text-white tracking-widest uppercase">{ach.name}</span>
                                            <span className={`font-bold ${ach.progress === ach.max ? 'text-warning' : 'text-gray-500'}`}>{ach.progress}/{ach.max}</span>
                                        </div>
                                        <div className="h-1.5 bg-white/10 w-full">
                                            <motion.div initial={{width:0}} animate={{width:`${(ach.progress/ach.max)*100}%`}} className={`h-full ${ach.progress === ach.max ? 'bg-warning shadow-glow-warning' : 'bg-primary'}`} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* STYLE VIEW */}
                {activeTab === 'STYLE' && (
                    <div className="space-y-6">
                        <div className="system-panel p-6">
                            <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 flex items-center gap-2"><Palette size={20} className="text-primary"/> System Themes</h3>
                            <div className="flex gap-4">
                                <div className="w-16 h-16 bg-black border-2 border-primary shadow-glow-primary cursor-pointer flex flex-col justify-end p-2 relative">
                                    <div className="absolute top-0 right-0 p-1"><Shield size={12} className="text-primary" /></div>
                                    <span className="text-[10px] tracking-widest text-primary font-bold">CYAN</span>
                                </div>
                                <div className="w-16 h-16 bg-black border-2 border-danger opacity-50 cursor-not-allowed flex flex-col justify-end p-2">
                                    <span className="text-[10px] tracking-widest text-danger font-bold">BLOOD</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-4 tracking-wider">Additional themes unlockable via Store or Rank Advancement.</p>
                        </div>
                        
                        <div className="system-panel p-6">
                            <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 flex items-center gap-2"><Trophy size={20} className="text-secondary"/> Avatar Registry</h3>
                            <div className="flex gap-4 overflow-x-auto pb-4">
                                {[1, 2, 3, 4].map(idx => (
                                    <div key={idx} className={`w-24 h-32 bg-black border ${idx === 1 ? 'border-secondary shadow-glow-primary' : 'border-white/10'} flex items-center justify-center cursor-pointer`}>
                                        <div className="text-4xl">{idx === 1 ? '🥷' : '🔒'}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* SETTINGS VIEW */}
                {activeTab === 'SETTINGS' && (
                    <div className="space-y-6">
                        <div className="system-panel p-6">
                            <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 flex items-center gap-2"><Settings size={20} className="text-gray-400"/> Configuration</h3>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center p-3 bg-black border border-white/5">
                                    <span className="text-sm tracking-wider">System Reminders (Push Notifications)</span>
                                    <button className="w-10 h-5 bg-primary/20 border border-primary relative">
                                        <div className="absolute right-0 top-0 w-5 h-5 bg-primary shadow-glow-primary" />
                                    </button>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-black border border-white/5">
                                    <span className="text-sm tracking-wider">Sound Effects</span>
                                    <button className="w-10 h-5 bg-white/5 border border-gray-600 relative">
                                        <div className="absolute left-0 top-0 w-5 h-5 bg-gray-500" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="system-panel p-6 border-danger/30">
                            <h3 className="text-sm font-heading font-bold text-danger tracking-widest uppercase mb-4">Danger Zone</h3>
                            <button onClick={handleLogout} className="btn-secondary border-danger text-danger hover:bg-danger/10 mb-4 w-full flex items-center justify-center gap-2">
                                <LogOut size={16} /> Logout
                            </button>
                            <button className="w-full text-xs text-gray-500 underline uppercase tracking-widest text-center hover:text-danger hover:no-underline">
                                Erase System Data (Delete Account)
                            </button>
                        </div>
                    </div>
                )}

            </motion.div>
        </div>
    );
};

export default Profile;
