import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Key, Shield, Ghost, Gem } from 'lucide-react';
import toast from 'react-hot-toast';

const Store = () => {
    const [activeTab, setActiveTab] = useState('ITEMS');
    const tabs = ['ITEMS', 'ARMORY', 'EXTRACTIONS', 'GOLD'];

    const handlePurchase = (item: string) => {
        toast.error(`Insufficient Gold for ${item}. Clear more Dungeon Gates!`);
    };

    const handleExtraction = () => {
        toast.error('Level 40 or higher required for Extraction');
    };

    const handleRealMoney = () => {
        toast('Redirecting to secure gateway...', { icon: '💳' });
        setTimeout(() => toast.error('Payment Gateway sandbox mode: Transaction aborted'), 1500);
    };

    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* STORE HEADER & TABS */}
                <div className="border-b border-white/10 pb-4">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase text-shadow-sm flex items-center gap-3">
                                <ShoppingCart className="text-warning" size={32} />
                                System Store
                            </h1>
                            <p className="text-sm text-gray-500 tracking-wider">EXCHANGE CURRENCY FOR ADVANTAGE</p>
                        </div>
                        <div className="text-right flex flex-col items-end">
                            <span className="text-xs text-gray-500 uppercase tracking-widest">Balance</span>
                            <span className="text-xl font-heading font-bold text-warning">0 G</span>
                        </div>
                    </div>
                    
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                        {tabs.map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 font-heading font-bold tracking-widest uppercase whitespace-nowrap transition-all border ${
                                    activeTab === tab 
                                    ? 'bg-primary/20 text-primary border-primary shadow-glow-primary' 
                                    : 'bg-black text-gray-500 border-white/10 hover:border-gray-400 hover:text-gray-300'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* TAB CONTENT */}
                <div className="space-y-4">
                    
                    {activeTab === 'ITEMS' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="system-panel p-5 bg-black hover:bg-white/5 transition-colors flex flex-col justify-between h-48 border-primary/50 shadow-glow-primary">
                                <div>
                                    <h3 className="font-heading font-bold text-primary tracking-widest uppercase text-lg">Premium Hunter Pass</h3>
                                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">Unlock exclusive daily dungeons, remove all ads, and gain +20% passive XP gain.</p>
                                </div>
                                <button onClick={handleRealMoney} className="btn-primary w-full mt-4 !text-sm">Subscribe - $9.99/mo</button>
                            </div>
                            <div className="system-panel p-5 bg-black hover:bg-white/5 transition-colors flex flex-col justify-between h-48">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-heading font-bold text-white tracking-widest uppercase">Dungeon Key</h3>
                                        <Key className="text-secondary" size={20} />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">Instantly unlock one Random C-Rank Gate for extra training rewards.</p>
                                </div>
                                <button onClick={() => handlePurchase('Dungeon Key')} className="btn-secondary w-full mt-4 !text-sm border-warning text-warning hover:bg-warning/10 shadow-none">500 G</button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ARMORY' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                { name: 'Knight Breastplate', desc: '+5% Stamina Recovery during active workouts', cost: '1,500 G', icon: Shield },
                                { name: 'Assassin Dagger', desc: '+10% Agility XP multiplier', cost: '2,000 G', icon: Shield },
                            ].map(item => (
                                <div key={item.name} className="system-panel p-5 bg-black hover:bg-white/5 transition-colors flex flex-col justify-between">
                                    <div>
                                        <div className="w-12 h-12 border border-white/20 flex items-center justify-center text-gray-400 mb-4 bg-white/5">
                                            <item.icon size={24} />
                                        </div>
                                        <h3 className="font-heading font-bold text-white tracking-widest uppercase">{item.name}</h3>
                                        <p className="text-xs text-gray-500 mt-1 min-h-[40px]">{item.desc}</p>
                                    </div>
                                    <button onClick={() => handlePurchase(item.name)} className="w-full mt-4 py-2 border border-warning text-warning font-heading font-bold uppercase tracking-widest text-sm hover:bg-warning/10">
                                        {item.cost}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'EXTRACTIONS' && (
                        <div className="system-panel p-8 text-center border-purple-500/30">
                            <Ghost className="mx-auto text-purple-500 mb-4 animate-pulse opacity-50" size={48} />
                            <h3 className="text-xl font-heading font-bold text-purple-400 tracking-widest uppercase mb-2">Shadow Monarch Extraction</h3>
                            <p className="text-sm text-gray-500 max-w-md mx-auto">
                                Defeat boss-level dungeon gates to unlock shadows. Equip them here to gain permanent automated stat generation.
                            </p>
                            <button onClick={handleExtraction} className="mt-8 inline-block px-4 py-2 bg-purple-500/10 border border-purple-500/50 text-purple-400 font-heading tracking-widest text-xs hover:bg-purple-500/30 hover:text-white transition-colors cursor-pointer">
                                ATTEMPT EXTRACTION
                            </button>
                        </div>
                    )}

                    {activeTab === 'GOLD' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                { amount: '1,000 G', price: '$4.99', best: false },
                                { amount: '5,500 G', price: '$19.99', best: true },
                                { amount: '15,000 G', price: '$49.99', best: false },
                            ].map(tier => (
                                <div key={tier.amount} className={`system-panel p-6 flex flex-col items-center justify-center relative group ${tier.best ? 'border-primary shadow-glow-primary scale-105 z-10' : 'border-white/10'}`}>
                                    {tier.best && (
                                        <div className="absolute -top-3 bg-primary text-black font-heading font-bold tracking-widest px-3 py-0.5 text-xs">BEST VALUE</div>
                                    )}
                                    <Gem className={`mb-3 ${tier.best ? 'text-primary' : 'text-gray-400'} group-hover:scale-110 transition-transform`} size={32} />
                                    <h3 className="text-2xl font-heading font-bold text-white tracking-widest uppercase mb-4">{tier.amount}</h3>
                                    <button onClick={handleRealMoney} className={`w-full py-2 font-heading font-bold uppercase tracking-widest text-sm transition-colors ${tier.best ? 'bg-primary text-black hover:bg-white' : 'border border-white/20 text-white hover:bg-white/10'}`}>
                                        {tier.price}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            </motion.div>
        </div>
    );
};

export default Store;
