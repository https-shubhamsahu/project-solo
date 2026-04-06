import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Target, Download, Check, Users, Dumbbell, Zap } from 'lucide-react';
import { planAPI } from '../services/api';
import toast from 'react-hot-toast';

const MasterPlan = () => {
    const [planData, setPlanData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState<any>(null);

    useEffect(() => {
        fetchPlan();
    }, []);

    const fetchPlan = async () => {
        try {
            const res = await planAPI.getMasterPlan();
            if (res.data.success) {
                setPlanData(res.data);
            }
        } catch (error) {
            console.error('Failed to get master plan:', error);
            toast.error('Failed to sync with System Server');
        } finally {
            setLoading(false);
        }
    };

    const handleClone = async () => {
        if (!planData?.plan) return;
        try {
            await planAPI.clonePlan(planData.plan._id);
            toast.success('Protocol Downloaded to Neural Link');
            fetchPlan();
        } catch (error) {
            toast.error('Failed to clone protocol');
        }
    };

    const handleProgress = async (dayNumber: number) => {
        if (!planData?.plan) return;
        try {
            await planAPI.updateProgress(planData.plan._id, dayNumber);
            toast.success('System Recorded Completion');
            fetchPlan();
        } catch (error) {
            toast.error('Already completed or not cloned');
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-background flex flex-col items-center justify-center text-primary font-heading tracking-widest animate-pulse">Syncing Protocol...</div>;
    }

    if (!planData || !planData.plan) {
        return <div className="min-h-screen bg-background p-4 text-center text-gray-500 font-heading">NO MASTER PROTOCOL FOUND</div>;
    }

    const { plan, userProgress, masterProgress, isFollowing, isMasterUser } = planData;
    
    // Derived states
    const totalDays = 21;
    const userPct = Math.round((userProgress.length / totalDays) * 100);
    const masterPct = Math.round((masterProgress.length / totalDays) * 100);

    return (
        <div className="min-h-screen bg-background p-4 pb-24 font-sans text-gray-200">
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="max-w-7xl mx-auto space-y-6">
                
                {/* HEADER */}
                <div className="border-b border-white/10 pb-4 mb-6">
                    <h1 className="text-3xl font-heading font-bold text-white tracking-widest uppercase text-shadow-sm flex items-center gap-3">
                        <Zap className="text-warning" size={32} />
                        {plan.title}
                    </h1>
                    <p className="text-sm text-gray-500 tracking-wider flex items-center gap-2 mt-1">
                        <Shield size={14} className="text-primary"/> CREATED BY {plan.creatorId?.username || 'SYSTEM ADMIN'}
                    </p>
                </div>

                {/* OVERVIEW STATS */}
                <div className="system-panel p-6 bg-black border-primary/30">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-4 text-xs font-bold tracking-widest uppercase">
                            <span className="flex items-center gap-1 text-gray-400"><Users size={16}/> {plan.followersCount} Hunters Following</span>
                        </div>
                        {!isFollowing && !isMasterUser && (
                            <button onClick={handleClone} className="btn-primary !py-1 !px-4 text-xs flex items-center gap-2">
                                <Download size={14}/> Clone Protocol
                            </button>
                        )}
                        {isFollowing && (
                            <span className="text-success text-xs font-bold tracking-widest border border-success/30 px-3 py-1 bg-success/10">Active Protocol</span>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-xs tracking-widest uppercase mb-1">
                                <span className="text-warning">Master's Progress</span>
                                <span className="text-warning">{masterPct}%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 w-full">
                                <motion.div initial={{width:0}} animate={{width:`${masterPct}%`}} className="h-full bg-warning shadow-glow-warning" />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-xs tracking-widest uppercase mb-1">
                                <span className="text-primary">Your Progress</span>
                                <span className="text-primary">{userPct}%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 w-full">
                                <motion.div initial={{width:0}} animate={{width:`${userPct}%`}} className="h-full bg-primary shadow-glow-primary" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 21-DAY GRID */}
                <div className="system-panel p-6">
                    <h3 className="text-lg font-heading font-bold text-white tracking-widest uppercase mb-4 mb-4 border-b border-white/10 pb-2">21-Day Matrix</h3>
                    
                    <div className="grid grid-cols-7 gap-2 md:gap-4">
                        {[...Array(totalDays)].map((_, i) => {
                            const dayNum = i + 1;
                            const isUserDone = userProgress.includes(dayNum);
                            const isMasterDone = masterProgress.includes(dayNum);
                            const activeClass = isUserDone 
                                ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(0,229,255,0.3)]' 
                                : isMasterDone 
                                    ? 'bg-warning/20 border-warning/50 text-warning/70' 
                                    : 'bg-black border-white/10 text-gray-600 hover:border-white/30';

                            return (
                                <motion.div 
                                    key={dayNum}
                                    whileHover={{scale: 1.05}}
                                    onClick={() => setSelectedDay(plan.days.find((d: any) => d.day === dayNum))}
                                    className={`aspect-square border flex flex-col items-center justify-center cursor-pointer transition-colors relative ${activeClass}`}
                                >
                                    {isMasterDone && !isUserDone && <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-warning shadow-glow-warning" />}
                                    <span className="font-heading font-bold text-lg md:text-xl">{dayNum}</span>
                                </motion.div>
                            );
                        })}
                    </div>
                    
                    <div className="mt-6 flex flex-wrap gap-4 text-xs tracking-widest uppercase font-bold">
                        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary/20 border border-primary"></div> You Completed</div>
                        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-warning/20 border border-warning/50"></div> Master Completed</div>
                    </div>
                </div>

                {/* SELECTED DAY DETAILS */}
                <AnimatePresence>
                    {selectedDay && (
                        <motion.div 
                            initial={{opacity:0, height:0}} 
                            animate={{opacity:1, height:'auto'}} 
                            exit={{opacity:0, height:0}}
                            className="system-panel p-6 border-secondary/50 shadow-[0_0_20px_rgba(255,0,255,0.1)] overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="text-secondary tracking-widest text-xs uppercase mb-1 font-bold">Week {selectedDay.week} - {selectedDay.phase}</div>
                                    <h3 className="text-2xl font-heading font-bold text-white tracking-widest uppercase">Day {selectedDay.day}: {selectedDay.type}</h3>
                                </div>
                                <button 
                                    onClick={() => handleProgress(selectedDay.day)}
                                    // Disable if not following (and not master), or if already done
                                    disabled={(!isFollowing && !isMasterUser) || userProgress.includes(selectedDay.day) || (isMasterUser && masterProgress.includes(selectedDay.day))}
                                    className={`px-4 py-2 font-heading font-bold tracking-widest uppercase text-xs flex items-center gap-2 transition-colors ${
                                        userProgress.includes(selectedDay.day) || (isMasterUser && masterProgress.includes(selectedDay.day))
                                        ? 'bg-success/20 text-success border border-success cursor-not-allowed'
                                        : 'btn-secondary text-secondary hover:bg-secondary/20 hover:text-white'
                                    }`}
                                >
                                    {userProgress.includes(selectedDay.day) || (isMasterUser && masterProgress.includes(selectedDay.day)) ? <><Check size={14} /> Completed</> : <><Target size={14} /> Mark Complete</>}
                                </button>
                            </div>

                            {selectedDay.type === 'rest' ? (
                                <div className="text-gray-400 italic text-sm py-4 border-t border-white/5 mt-4">System recovery mode engaged. No mandatory exercises today.</div>
                            ) : (
                                <div className="space-y-4 mt-6">
                                    {selectedDay.exercises.map((ex: any, idx: number) => (
                                        <div key={idx} className="p-4 bg-black border border-white/5 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="text-secondary bg-secondary/10 p-2"><Dumbbell size={20}/></div>
                                                <div>
                                                    <div className="font-heading font-bold text-white tracking-wide uppercase">{ex.name}</div>
                                                    <div className="text-xs text-gray-500 mt-1">{ex.tips}</div>
                                                </div>
                                            </div>
                                            <div className="flex gap-4 text-center md:text-right">
                                                <div>
                                                    <div className="text-[10px] text-gray-500 uppercase tracking-widest">Sets x Reps</div>
                                                    <div className="font-bold text-primary">{ex.sets} x {ex.reps}</div>
                                                </div>
                                                <div>
                                                    <div className="text-[10px] text-gray-500 uppercase tracking-widest">Rest</div>
                                                    <div className="font-bold text-warning">{ex.rest_seconds}s</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

            </motion.div>
        </div>
    );
};

export default MasterPlan;
