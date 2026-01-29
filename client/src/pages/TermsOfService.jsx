import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, Heart, AlertCircle, CheckCircle } from 'lucide-react';
import { AuthContext } from '../App';

const TermsOfService = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [heartEffect, setHeartEffect] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleHeartClick = () => {
        if (user) {
            setHeartEffect(true);
            setShowSuccess(true);
            setTimeout(() => {
                setHeartEffect(false);
                setTimeout(() => setShowSuccess(false), 2000);
            }, 1000);
        } else {
            // Optional: Redirect to login or show message
            alert("Please login to pledge your oath!");
            navigate('/auth');
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -30 },
        visible: { opacity: 1, x: 0 }
    };

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '8rem 2rem' }}>
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at center, rgba(30, 64, 175, 0.05) 0%, transparent 70%)',
                pointerEvents: 'none',
                zIndex: 0
            }}></div>

            <motion.div
                className="max-w-4xl mx-auto"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                style={{ position: 'relative', zIndex: 1 }}
            >
                <motion.div variants={itemVariants} style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => navigate(-1)}
                        className="btn-outline"
                        style={{
                            padding: '0.6rem 1.5rem', fontSize: '1rem', borderRadius: '50px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.02)',
                            color: '#cbd5e1',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                        }}
                        onMouseOver={e => {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.borderColor = 'var(--primary)';
                            e.currentTarget.style.color = 'white';
                        }}
                        onMouseOut={e => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                            e.currentTarget.style.color = '#94a3b8';
                        }}
                    >
                        ← Back
                    </button>
                </motion.div>

                <motion.div variants={itemVariants} style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <div style={{
                        width: '80px', height: '80px', background: 'rgba(56, 189, 248, 0.1)',
                        borderRadius: '50%', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 2rem auto',
                        border: '1px solid rgba(56, 189, 248, 0.2)'
                    }}>
                        <Scale size={40} className="text-gradient" />
                    </div>
                    <h1 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '1rem' }}>Terms of Service</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.2rem' }}>Agreement for the AURA Healthcare Ecosystem</p>
                </motion.div>

                <div style={{ display: 'grid', gap: '2rem' }}>
                    {[
                        {
                            title: 'Acceptance of Terms',
                            desc: 'By accessing Aura, you agree to be bound by these high-level medical service protocols. If you do not agree, please do not use our advanced diagnostics.'
                        },
                        {
                            title: 'Medical Disclaimer',
                            desc: 'Aura is an AI-powered diagnostic assistant. While highly accurate, it is not a replacement for professional human medical judgment. Always consult with our certified doctors for final verification.'
                        },
                        {
                            title: 'User Responsibilities',
                            desc: 'You are responsible for providing accurate health metrics. Misinformation can lead to incorrect AI insights. Maintain the security of your biometric login credentials.'
                        },
                        {
                            title: 'Limitation of Liability',
                            desc: 'Aura Health Systems is committed to excellence. However, we are not liable for autonomous medical decisions made without professional human consultation.'
                        }
                    ].map((section, idx) => (
                        <motion.div
                            key={idx}
                            variants={itemVariants}
                            className="glass-panel"
                            style={{ padding: '2.5rem', borderLeft: '4px solid var(--primary)' }}
                            whileHover={{ scale: 1.02, x: 10 }}
                        >
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem', color: 'white' }}>{section.title}</h3>
                            <p style={{ color: '#cbd5e1', lineHeight: 1.7 }}>{section.desc}</p>
                        </motion.div>
                    ))}
                </div>

                <motion.div variants={itemVariants} style={{ marginTop: '4rem', padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px dashed rgba(255,255,255,0.1)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ position: 'relative', cursor: user ? 'pointer' : 'default' }} onClick={handleHeartClick}>
                            <Heart
                                size={24}
                                className={user ? "text-gradient" : ""}
                                style={{ color: user ? 'var(--primary)' : '#475569', transition: 'all 0.3s' }}
                            />

                            <AnimatePresence>
                                {heartEffect && (
                                    <motion.div
                                        initial={{ scale: 1, opacity: 1, y: 0 }}
                                        animate={{
                                            scale: [1, 2, 4],
                                            opacity: [1, 0.8, 0],
                                            y: [0, -50, -150],
                                            rotate: [0, 15, -15, 0]
                                        }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            color: '#ef4444',
                                            pointerEvents: 'none',
                                            zIndex: 10
                                        }}
                                    >
                                        <Heart size={24} fill="#ef4444" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <p style={{ color: '#cbd5e1', fontSize: '1rem' }}>We operate under the Hippocratic Oath for the Digital Age: Do no harm and prioritize patient wellness above all else.</p>
                    </div>

                    <AnimatePresence>
                        {showSuccess && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                style={{
                                    position: 'absolute',
                                    right: '2rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                    color: '#10b981',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                <CheckCircle size={16} /> Oath Pledged Successfully!
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default TermsOfService;
