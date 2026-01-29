import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

const PrivacyPolicy = () => {
    const navigate = useNavigate();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '8rem 2rem' }}>
            {/* Background Elements */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.05) 0%, transparent 50%), radial-gradient(circle at 90% 80%, rgba(16, 185, 129, 0.05) 0%, transparent 50%)',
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
                        width: '80px', height: '80px', background: 'rgba(99, 102, 241, 0.1)',
                        borderRadius: '20px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 2rem auto',
                        border: '1px solid rgba(99, 102, 241, 0.2)'
                    }}>
                        <Shield size={40} className="text-gradient" />
                    </div>
                    <h1 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '1rem' }}>Privacy Policy</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.2rem' }}>Last Updated: January 2026</p>
                </motion.div>

                <motion.div variants={itemVariants} className="glass-panel" style={{ padding: '3rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <Eye size={24} style={{ color: 'var(--primary)' }} />
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Data We Collect</h2>
                    </div>
                    <p style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: '1.1rem' }}>
                        At AURA, your privacy is our DNA. We collect information to provide better medical services. This includes personal identification, health metrics you choose to share, and interaction data to improve our AI diagnostics. We never sell your data; we protect it as if it were our own.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} className="glass-panel" style={{ padding: '3rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <Lock size={24} style={{ color: '#ef4444' }} />
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Security Protocols</h2>
                    </div>
                    <p style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: '1.1rem' }}>
                        Our systems use end-to-end 256-bit encryption. Medical records are stored in decentralized, HIPAA-compliant vaults. Our AI processing happens in isolated environments, ensuring that even our engineers cannot access your raw health data without explicit authorization.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} className="glass-panel" style={{ padding: '3rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <FileText size={24} style={{ color: 'var(--secondary)' }} />
                        <h2 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Your Rights</h2>
                    </div>
                    <p style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: '1.1rem' }}>
                        You have the total right to access, export, or delete your data at any time. Our "Right to be Forgotten" protocol ensures that upon request, all your medical history is purged from our systems across the globe within 24 hours.
                    </p>
                </motion.div>

                <motion.div variants={itemVariants} style={{ textAlign: 'center', marginTop: '4rem', color: '#94a3b8' }}>
                    <p>Questions? Contact our Data Protection Officer at <a href="mailto:privacy@aura.health" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 800, transition: 'all 0.3s', borderBottom: '1px solid transparent' }} onMouseOver={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.borderBottomColor = 'white'; }} onMouseOut={e => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderBottomColor = 'transparent'; }}>privacy@aura.health</a></p>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default PrivacyPolicy;
