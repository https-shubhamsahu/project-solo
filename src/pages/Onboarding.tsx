import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Target, Flame, ChevronRight } from 'lucide-react';

const steps = ['WELCOME', 'STRENGTH', 'ENDURANCE', 'INVENTORY', 'CLASS'];

const Onboarding = () => {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        pushups: 0,
        running: '0',
        equipment: [] as string[],
        combatStyle: ''
    });

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(s => s + 1);
        } else {
            // Save & Finish
            updateUser({ stats: { strength: formData.pushups > 20 ? 15 : 10, agility: 10, stamina: 10, focus: 10 } });
            navigate('/dashboard');
        }
    };

    const toggleEquipment = (item: string) => {
        setFormData(prev => ({
            ...prev,
            equipment: prev.equipment.includes(item) 
                ? prev.equipment.filter(i => i !== item)
                : [...prev.equipment, item]
        }));
    };

    return (
        <div className="min-h-screen bg-black text-white font-sans overflow-hidden flex flex-col relative select-none">
            
            {/* Background effects */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-black to-black pointer-events-none" />
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
                <AnimatePresence mode="wait">
                    
                    {/* STEP 0: WELCOME */}
                    {currentStep === 0 && (
                        <motion.div key="welcome" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, y:-20}} className="text-center w-full max-w-md">
                            <div className="w-full h-48 mb-8 bg-gradient-to-t from-primary/20 to-transparent flex items-end justify-center pb-4 opacity-80 silhouette-bg">
                                <Shield className="w-32 h-32 text-primary drop-shadow-[0_0_15px_rgba(0,229,255,0.8)]" />
                            </div>
                            <h1 className="text-5xl font-heading font-black tracking-widest uppercase mb-4 text-shadow-sm">The Awakening</h1>
                            <p className="text-gray-400 mb-8 tracking-widest text-sm">WELCOME, HUNTER.</p>
                            
                            <div className="space-y-4">
                                <button className="btn-primary w-full shadow-glow-primary" onClick={handleNext}>INITIATE SYSTEM CALIBRATION</button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 1: STRENGTH */}
                    {currentStep === 1 && (
                        <motion.div key="str" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="w-full max-w-sm system-panel p-8">
                            <h2 className="text-2xl font-heading font-bold text-danger tracking-widest uppercase mb-2">Calibration: Strength</h2>
                            <p className="text-xs tracking-wider text-gray-400 mb-8">MAXIMUM PUSH-UPS IN ONE SET?</p>
                            
                            <input type="number" 
                                className="w-full bg-black border-2 border-danger text-danger text-4xl font-heading text-center py-4 outline-none shadow-glow-danger" 
                                placeholder="0"
                                value={formData.pushups || ''}
                                onChange={e => setFormData({...formData, pushups: parseInt(e.target.value) || 0})}
                            />
                            
                            <button className="btn-primary mt-8 w-full !bg-danger hover:!bg-white text-black font-bold tracking-widest shadow-glow-danger flex items-center justify-center gap-2" onClick={handleNext}>
                                RECORD <ChevronRight />
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 2: ENDURANCE */}
                    {currentStep === 2 && (
                        <motion.div key="end" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="w-full max-w-sm system-panel p-8 block border-success/30">
                            <h2 className="text-2xl font-heading font-bold text-success tracking-widest uppercase mb-2">Calibration: Endurance</h2>
                            <p className="text-xs tracking-wider text-gray-400 mb-8">AVERAGE RUNNING DISTANCE?</p>
                            
                            <div className="grid grid-cols-1 gap-3">
                                {['< 1 Mile (Beginner)', '1-3 Miles (Average)', '3-5 Miles (Advanced)', '5+ Miles (Elite)'].map(opt => (
                                    <div key={opt} 
                                        onClick={() => setFormData({...formData, running: opt})}
                                        className={`p-4 border font-heading tracking-widest text-sm cursor-pointer uppercase text-center transition-all ${formData.running === opt ? 'bg-success/20 border-success text-success shadow-glow-success scale-105' : 'bg-black border-white/10 text-gray-500 hover:border-success/50'}`}>
                                        {opt}
                                    </div>
                                ))}
                            </div>
                            
                            <button className="btn-primary mt-8 w-full !bg-success !text-black hover:!bg-white flex items-center justify-center gap-2" onClick={handleNext}>
                                CONFIRM <ChevronRight />
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 3: INVENTORY */}
                    {currentStep === 3 && (
                        <motion.div key="inv" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="w-full max-w-sm system-panel p-8 block border-purple-500/30">
                            <h2 className="text-2xl font-heading font-bold text-purple-400 tracking-widest uppercase mb-2">Calibration: Inventory</h2>
                            <p className="text-xs tracking-wider text-gray-400 mb-6">SELECT AVAILABLE EQUIPMENT</p>
                            
                            <div className="grid grid-cols-2 gap-3 mb-8">
                                {['Dumbbells', 'Pull-up Bar', 'Gym Access', 'Resistance Bands', 'Kettlebell', 'None (Bodyweight)'].map(item => (
                                    <div key={item} 
                                        onClick={() => toggleEquipment(item)}
                                        className={`p-3 border text-xs cursor-pointer font-bold transition-all text-center flex items-center justify-center h-16 ${formData.equipment.includes(item) ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]' : 'bg-black border-white/10 text-gray-500'}`}>
                                        {item}
                                    </div>
                                ))}
                            </div>
                            
                            <button className="w-full py-3 bg-purple-500 text-black font-heading font-bold tracking-widest uppercase hover:bg-white transition-colors flex justify-center items-center gap-2" onClick={handleNext}>
                                STORE <ChevronRight />
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 4: CLASS */}
                    {currentStep === 4 && (
                        <motion.div key="class" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="w-full max-w-2xl">
                            <h2 className="text-3xl font-heading font-bold text-primary tracking-widest uppercase mb-2 text-center">Combat Style Selection</h2>
                            <p className="text-sm tracking-wider text-gray-400 mb-8 text-center">CHOOSE YOUR PATH</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {[
                                    { id: 'Warrior', desc: 'Balanced build focusing on strength and stamina.', icon: Shield, color: 'text-danger' },
                                    { id: 'Assassin', desc: 'High agility and burst intensity workouts.', icon: Target, color: 'text-secondary' },
                                    { id: 'Tank', desc: 'High endurance and heavy lifting focus.', icon: Flame, color: 'text-warning' }
                                ].map(cls => (
                                    <div key={cls.id} 
                                        onClick={() => setFormData({...formData, combatStyle: cls.id})}
                                        className={`system-panel p-6 flex flex-col items-center text-center cursor-pointer transition-all ${formData.combatStyle === cls.id ? 'border-primary shadow-glow-primary scale-105 bg-primary/10' : 'bg-black border-white/10 hover:border-white/30'}`}>
                                        <cls.icon className={`${cls.color} mb-4 w-12 h-12`} />
                                        <div className="font-heading font-bold tracking-widest uppercase mb-2 text-lg">{cls.id}</div>
                                        <div className="text-xs text-gray-400 min-h-[40px]">{cls.desc}</div>
                                    </div>
                                ))}
                            </div>

                            <button className="btn-primary mt-12 w-full max-w-xs mx-auto flex items-center justify-center gap-2" disabled={!formData.combatStyle} onClick={handleNext}>
                                AWAKEN <ChevronRight />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
        </div>
    );
};

export default Onboarding;
