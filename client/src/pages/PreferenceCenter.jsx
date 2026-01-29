import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Shield, Bell, Database, CheckCircle, ChevronLeft } from 'lucide-react';

const PreferenceCenter = () => {
    const navigate = useNavigate();
    const [preferences, setPreferences] = useState({
        essential: true, // Always true
        analytics: true,
        personalization: true,
        marketing: false,
        notifications: true
    });
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const togglePreference = (key) => {
        if (key === 'essential') return;
        setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '8rem 2rem' }}>
            <div style={{
                position: 'fixed',
                top: 0, left: 0, width: '100%', height: '100%',
                background: 'radial-gradient(circle at 50% 10%, rgba(99, 102, 241, 0.05) 0%, transparent 60%)',
                pointerEvents: 'none', zIndex: 0
            }}></div>

            <motion.div
                className="max-w-3xl mx-auto"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                style={{ position: 'relative', zIndex: 1 }}
            >
                <motion.div variants={itemVariants} style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            background: 'none', border: 'none', color: '#cbd5e1',
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            cursor: 'pointer', fontSize: '1rem', padding: 0
                        }}
                        onMouseOver={e => e.currentTarget.style.color = 'white'}
                        onMouseOut={e => e.currentTarget.style.color = '#94a3b8'}
                    >
                        <ChevronLeft size={20} /> Back to Ecosystem
                    </button>
                </motion.div>

                <motion.div variants={itemVariants} style={{ marginBottom: '4rem' }}>
                    <h1 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '1rem' }}>Preference Center</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.2rem' }}>Configure how AURA interacts with your digital footprint.</p>
                </motion.div>

                <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '4rem' }}>
                    {[
                        { id: 'essential', icon: <Shield />, title: 'Strictly Necessary', desc: 'Required for core security and session management. Cannot be disabled.' },
                        { id: 'analytics', icon: <Database />, title: 'Advanced Analytics', desc: 'Allows us to monitor system performance and improve AI diagnostic accuracy.' },
                        { id: 'personalization', icon: <Settings />, title: 'Personalization', desc: 'Enables tailored medical insights based on your interaction history.' },
                        { id: 'notifications', icon: <Bell />, title: 'Smart Notifications', desc: 'Delivers real-time health alerts and appointment reminders.' }
                    ].map((pref) => (
                        <motion.div
                            key={pref.id}
                            variants={itemVariants}
                            className="glass-panel"
                            style={{
                                padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                borderLeft: pref.id === 'essential' ? '4px solid #475569' : '4px solid var(--primary)',
                                opacity: pref.id === 'essential' ? 0.7 : 1
                            }}
                        >
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <div style={{ color: 'var(--primary)' }}>{pref.icon}</div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.2rem' }}>{pref.title}</h3>
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{pref.desc}</p>
                                </div>
                            </div>
                            <div
                                onClick={() => togglePreference(pref.id)}
                                style={{
                                    width: '50px', height: '26px', borderRadius: '13px',
                                    background: preferences[pref.id] ? 'var(--primary)' : '#1e293b',
                                    position: 'relative', cursor: pref.id === 'essential' ? 'default' : 'pointer',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                }}
                            >
                                <motion.div
                                    animate={{ x: preferences[pref.id] ? 26 : 2 }}
                                    style={{
                                        width: '22px', height: '22px', borderRadius: '50%',
                                        background: 'white', position: 'absolute', top: '2px'
                                    }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                <motion.div variants={itemVariants} style={{ textAlign: 'center' }}>
                    <button
                        onClick={handleSave}
                        className="btn-gradient"
                        style={{ padding: '1.2rem 4rem', fontSize: '1.1rem' }}
                    >
                        Update My Ecosystem
                    </button>

                    <AnimatePresence>
                        {saved && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                style={{
                                    marginTop: '2rem', color: '#10b981', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                    fontWeight: 600
                                }}
                            >
                                <CheckCircle size={20} /> Preferences synchronized across all nodes!
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default PreferenceCenter;
