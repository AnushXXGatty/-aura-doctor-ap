import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cookie, Settings, BarChart, Database } from 'lucide-react';

const CookiePolicy = () => {
    const navigate = useNavigate();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const floatingAnimation = {
        y: [0, -10, 0],
        transition: {
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
        }
    };

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '8rem 2rem' }}>
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 10% 90%, rgba(245, 158, 11, 0.05) 0%, transparent 50%)',
                pointerEvents: 'none',
                zIndex: 0
            }}></div>

            <motion.div
                className="max-w-4xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ position: 'relative', zIndex: 1 }}
            >
                <div style={{ marginBottom: '2rem' }}>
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
                </div>

                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <motion.div
                        animate={floatingAnimation}
                        style={{
                            width: '100px', height: '100px', background: 'rgba(245, 158, 11, 0.1)',
                            borderRadius: '30px', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', margin: '0 auto 2.5rem auto',
                            border: '1px solid rgba(245, 158, 11, 0.2)',
                            boxShadow: '0 0 30px rgba(245, 158, 11, 0.1)'
                        }}
                    >
                        <Cookie size={50} style={{ color: '#f59e0b' }} />
                    </motion.div>
                    <h1 className="text-gradient" style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '1.5rem' }}>Cookie Policy</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.3rem', maxWidth: '600px', margin: '0 auto' }}>
                        How AURA uses digital identifiers to personalize your healthcare experience.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2.5rem' }}>
                    {[
                        {
                            icon: <Settings size={30} />,
                            title: 'Essential Cookies',
                            desc: 'These are vital for basic security and navigation. Without them, Aura cannot maintain your encrypted session.'
                        },
                        {
                            icon: <BarChart size={30} />,
                            title: 'Analytics & Insight',
                            desc: 'We track anonymous interactions to see how you use our diagnostics, allowing us to evolve the system for better patient outcomes.'
                        },
                        {
                            icon: <Database size={30} />,
                            title: 'Personalization',
                            desc: 'These cookies remember your preferences, like language or recently viewed medicines, making your next visit seamless.'
                        }
                    ].map((item, idx) => (
                        <motion.div
                            key={idx}
                            className="glass-panel"
                            style={{ padding: '3rem', position: 'relative', overflow: 'hidden' }}
                            whileHover={{ y: -10, borderColor: 'rgba(245, 158, 11, 0.3)' }}
                        >
                            <div style={{ color: '#f59e0b', marginBottom: '1.5rem' }}>{item.icon}</div>
                            <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1rem' }}>{item.title}</h3>
                            <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{item.desc}</p>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    style={{
                        marginTop: '5rem', padding: '3rem', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.05), transparent)',
                        borderRadius: '30px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center'
                    }}
                >
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1.5rem' }}>Manage Your Ecosystem</h2>
                    <p style={{ color: '#cbd5e1', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem auto' }}>
                        You are in total control. You can adjust your browser settings to refuse cookies, though it might affect some of Aura's intelligent predictive features.
                    </p>
                    <button
                        onClick={() => navigate('/preferences')}
                        className="btn-outline"
                        style={{ borderColor: '#f59e0b', color: '#f59e0b', cursor: 'pointer' }}
                    >
                        Open Preference Center
                    </button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default CookiePolicy;
