import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Play, Pause, SkipForward, X, Trophy,
    TrendingUp, Share2, ArrowRight, Flame, Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundManager';
import { useGame } from '../context/GameContext';

type Phase = 'countdown' | 'workout' | 'complete';

const ActiveDungeon = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { clearDungeon, clearCustomDungeon } = useGame();
    
    const state = location.state as any;
    const dungeon = state?.dungeon; // Will have id, name, xpReward, exercises, stats/statReward

    const [phase, setPhase] = useState<Phase>('countdown');
    const [countdown, setCountdown] = useState(3);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [exerciseTime, setExerciseTime] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [completedExercises, setCompletedExercises] = useState<number[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Fallback if accessed without state
    useEffect(() => {
        if (!dungeon) navigate('/dungeon');
    }, [dungeon, navigate]);

    // Countdown timer
    useEffect(() => {
        if (phase === 'countdown' && countdown > 0) {
            const t = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(t);
        } else if (phase === 'countdown' && countdown === 0) {
            setPhase('workout');
            playSound('start');
        }
    }, [phase, countdown]);

    // Workout timer
    useEffect(() => {
        if (phase === 'workout' && !isPaused) {
            const t = setInterval(() => setExerciseTime(prev => prev + 1), 1000);
            return () => clearInterval(t);
        }
    }, [phase, isPaused]);

    const playSound = (type: 'start' | 'next' | 'complete' | 'stop') => {
        soundManager.resume();
        switch (type) {
            case 'start':    soundManager.playStart(); break;
            case 'next':     soundManager.playTimerTick(); break;
            case 'complete': soundManager.playDungeonComplete(); break;
            case 'stop':     soundManager.playStop(); break;
        }
    };

    const handleNextExercise = async () => {
        if (isSubmitting) return;

        setCompletedExercises([...completedExercises, currentExerciseIndex]);

        if (currentExerciseIndex < dungeon.exercises.length - 1) {
            setCurrentExerciseIndex(currentExerciseIndex + 1);
            setExerciseTime(0);
            playSound('next');
        } else {
            // Dungeon complete
            setIsSubmitting(true);
            try {
                if (dungeon.id === 'custom') {
                    await clearCustomDungeon(dungeon.name, dungeon.xpReward, dungeon.stats);
                } else {
                    await clearDungeon(dungeon.id, Math.ceil(exerciseTime / 60));
                }
                
                playSound('complete');
                confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 }, colors: ['#00f3ff', '#bc13fe', '#0aff60'] });
                setPhase('complete');
            } catch (err: any) {
                alert(err.message || 'Failed to complete dungeon on server');
                // Even on fail, we stop the timer. User might need to try again or go back.
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    const handleQuit = () => {
        if (window.confirm('Are you sure you want to quit? You will lose all progress.')) {
            navigate('/dungeon');
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!dungeon) return null;

    const progress = ((completedExercises.length) / dungeon.exercises.length) * 100;
    
    // Normalize exercises depending on if it's custom or predefined
    const currentExName = typeof dungeon.exercises[currentExerciseIndex] === 'string' 
        ? dungeon.exercises[currentExerciseIndex] 
        : `${dungeon.exercises[currentExerciseIndex].name} - ${dungeon.exercises[currentExerciseIndex].sets}x${dungeon.exercises[currentExerciseIndex].reps}`;

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <AnimatePresence mode="wait">

                {/* COUNTDOWN */}
                {phase === 'countdown' && (
                    <motion.div key="countdown" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }} className="text-center">
                        <h2 className="text-2xl font-heading font-bold mb-8 text-primary">{dungeon.name}</h2>
                        <motion.div key={countdown} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.5, opacity: 0 }}
                            className="text-9xl font-heading font-bold text-primary mb-4">
                            {countdown}
                        </motion.div>
                        <p className="text-gray-400">Get ready...</p>
                    </motion.div>
                )}

                {/* WORKOUT */}
                {phase === 'workout' && (
                    <motion.div key="workout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-heading font-bold">{dungeon.name}</h2>
                            <button onClick={handleQuit} className="text-gray-400 hover:text-red-500 transition-colors"><X size={24} /></button>
                        </div>

                        <div className="mb-8">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-400">Progress</span>
                                <span className="text-primary font-bold">{completedExercises.length} / {dungeon.exercises.length}</span>
                            </div>
                            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-gradient-to-r from-primary to-secondary" />
                            </div>
                        </div>

                        <motion.div key={currentExerciseIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-8 border border-white/10 text-center mb-6">
                            <div className="text-sm text-gray-400 mb-2">Exercise {currentExerciseIndex + 1} of {dungeon.exercises.length}</div>
                            <h3 className="text-3xl sm:text-4xl font-heading font-bold mb-6 text-white">{currentExName}</h3>

                            <div className="text-6xl font-heading font-bold text-primary mb-8">{formatTime(exerciseTime)}</div>

                            <div className="flex items-center justify-center gap-4">
                                <button onClick={() => setIsPaused(!isPaused)}
                                    className="w-16 h-16 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-colors">
                                    {isPaused ? <Play className="text-primary" size={28} /> : <Pause className="text-primary" size={28} />}
                                </button>
                                <button onClick={handleNextExercise} disabled={isSubmitting} className="btn-primary px-8 py-4 text-lg min-w-[150px]">
                                    {isSubmitting ? <><Loader2 size={20} className="animate-spin inline" /></>
                                        : currentExerciseIndex === dungeon.exercises.length - 1 ? 'Finish' : <><SkipForward size={20} className="ml-1 inline" /> Next</>}
                                </button>
                            </div>
                        </motion.div>

                        <div className="glass-card p-4 border border-white/10">
                            <div className="text-sm text-gray-400 mb-3">Exercises:</div>
                            <div className="space-y-2">
                                {dungeon.exercises.map((ex: any, i: number) => {
                                    const name = typeof ex === 'string' ? ex : `${ex.name} - ${ex.sets}x${ex.reps}`;
                                    return (
                                        <div key={i} className={`flex items-center gap-2 text-sm ${
                                            completedExercises.includes(i) ? 'text-green-500 line-through' 
                                            : i === currentExerciseIndex ? 'text-primary font-bold' : 'text-gray-400'
                                        }`}>
                                            <div className={`w-2 h-2 rounded-full ${completedExercises.includes(i) ? 'bg-green-500' : i === currentExerciseIndex ? 'bg-primary' : 'bg-gray-600'}`} />
                                            {name}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* COMPLETE */}
                {phase === 'complete' && (
                    <motion.div key="complete" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl text-center">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
                            className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(0,243,255,0.5)]">
                            <Trophy className="text-white" size={64} />
                        </motion.div>
                        <h2 className="text-4xl font-heading font-bold mb-2">DUNGEON CLEARED!</h2>
                        <p className="text-gray-400 mb-8">Congratulations! You've completed {dungeon.name}</p>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            className="glass-card p-6 border border-primary/30 bg-primary/5 mb-6">
                            <h3 className="text-lg font-heading font-bold mb-4 flex items-center justify-center gap-2">
                                <Flame className="text-primary" /> Rewards Earned
                            </h3>
                            <div className="mb-6">
                                <div className="text-5xl font-heading font-bold text-primary mb-2">+{dungeon.xpReward} XP</div>
                            </div>
                            <div className="mb-4">
                                <div className="text-sm text-gray-400 mb-2">Stats Improved:</div>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {(dungeon.stats || []).map((stat: any) => (
                                        <span key={stat.stat} className="px-3 py-1 rounded-full bg-white/10 text-primary font-bold text-sm">
                                            {stat.stat.toUpperCase()} +{stat.boost}
                                        </span>
                                    ))}
                                    {(!dungeon.stats && dungeon.statReward) && Object.entries(dungeon.statReward).filter(([,v]) => Number(v)>0).map(([k,v]) => (
                                        <span key={k} className="px-3 py-1 rounded-full bg-white/10 text-primary font-bold text-sm">
                                            {k.toUpperCase()} +{v as number}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button onClick={() => alert('Sharing coming soon!')} className="flex-1 glass-card p-4 hover:border-primary flex items-center justify-center gap-2">
                                <Share2 size={18} /> Share
                            </button>
                            <button onClick={() => navigate('/dashboard')} className="flex-1 btn-primary flex items-center justify-center gap-2">
                                Back to Dashboard <ArrowRight size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ActiveDungeon;
