import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, PhoneCall, Beaker, UserCheck, Handshake, ChevronLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const HospitalServices = () => {
    const navigate = useNavigate();
    const { hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const element = document.getElementById(hash.replace('#', ''));
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            window.scrollTo(0, 0);
        }
    }, [hash]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const sectionVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: { opacity: 1, y: 0 }
    };

    const services = [
        {
            id: 'find-hospital',
            title: 'Find a Hospital',
            icon: <MapPin size={40} />,
            desc: 'Locate the nearest AURA-certified medical facility equipped with advanced AI diagnostics and 24/7 care.',
            color: '#06b6d4',
            features: ['Real-time Distance calculation', 'Ambulance integration', 'Live waiting room status']
        },
        {
            id: 'emergency',
            title: 'Emergency Care',
            icon: <PhoneCall size={40} />,
            desc: 'Immediate response unit. Connect with critical care specialists and deploy emergency services within seconds.',
            color: '#ef4444',
            features: ['One-touch SOS button', 'Medical history pre-sync', 'Direct physician pipeline']
        },
        {
            id: 'labs',
            title: 'Lab Locations',
            icon: <Beaker size={40} />,
            desc: 'High-precision testing centers for genomics, pathology, and advanced biometric analysis.',
            color: '#8b5cf6',
            features: ['Digital sample tracking', 'Home collection services', 'Encrypted result delivery']
        },
        {
            id: 'specialists',
            title: 'Specialist Search',
            icon: <UserCheck size={40} />,
            desc: 'Access a global network of top-tier specialists curated by Aura AI based on your specific health metrics.',
            color: '#10b981',
            features: ['AI-driven matching', 'Video consultation portal', 'Integrated referral system']
        },
        {
            id: 'partners',
            title: 'Insurance Partners',
            icon: <Handshake size={40} />,
            desc: 'Seamless medical billing and claims processing with our international insurance partners.',
            color: '#f59e0b',
            features: ['Auto-claim filing', 'No-cashless transactions', 'Coverage prediction']
        }
    ];

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '8rem 2rem' }}>
            {/* Medical Themed Background Overlay */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0, width: '100%', height: '100%',
                background: 'radial-gradient(circle at 0% 0%, rgba(6, 182, 212, 0.05) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(99, 102, 241, 0.05) 0%, transparent 50%)',
                pointerEvents: 'none', zIndex: 0
            }}></div>

            <motion.div
                className="max-w-6xl mx-auto"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                style={{ position: 'relative', zIndex: 1 }}
            >
                <motion.div variants={sectionVariants} style={{ marginBottom: '4rem' }}>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            background: 'none', border: 'none', color: '#06b6d4',
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            cursor: 'pointer', fontSize: '1rem', padding: 0, marginBottom: '2rem'
                        }}
                    >
                        <ChevronLeft size={20} /> Return to Aura Core
                    </button>
                    <h1 className="text-gradient" style={{ fontSize: '4rem', fontWeight: 900, marginBottom: '1.5rem' }}>Hospital & Services</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.4rem', maxWidth: '800px' }}>
                        The official gateway to Aura's global healthcare infrastructure. Access premium services designed for human health optimization.
                    </p>
                </motion.div>

                <div style={{ display: 'grid', gap: '6rem' }}>
                    {services.map((service, index) => (
                        <motion.section
                            id={service.id}
                            key={service.id}
                            variants={sectionVariants}
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                gap: '3rem',
                                alignItems: 'center',
                                padding: '4rem',
                                borderRadius: '40px',
                                background: `linear-gradient(135deg, rgba(255,255,255,0.01) 0%, rgba(${index % 2 === 0 ? '6, 182, 212' : '99, 102, 241'}, 0.03) 100%)`,
                                border: '1px solid rgba(255,255,255,0.05)',
                                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
                            }}
                        >
                            <div style={{ order: index % 2 === 0 ? 1 : 2 }}>
                                <div style={{
                                    width: '80px', height: '80px', borderRadius: '24px',
                                    background: `${service.color}15`, display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    color: service.color, marginBottom: '2rem',
                                    border: `1px solid ${service.color}30`
                                }}>
                                    {service.icon}
                                </div>
                                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1.5rem', color: 'white' }}>{service.title}</h2>
                                <p style={{ color: '#cbd5e1', fontSize: '1.2rem', lineHeight: 1.8, marginBottom: '2.5rem' }}>
                                    {service.desc}
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                                    {service.features.map((f, i) => (
                                        <span key={i} style={{
                                            padding: '0.6rem 1.2rem', borderRadius: '50px',
                                            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                                            fontSize: '0.9rem', color: '#cbd5e1'
                                        }}>{f}</span>
                                    ))}
                                </div>
                            </div>
                            <div style={{
                                order: index % 2 === 0 ? 2 : 1,
                                height: '350px', borderRadius: '30px',
                                background: `radial-gradient(circle at center, ${service.color}10 0%, transparent 70%)`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                border: '1px dashed rgba(255,255,255,0.1)'
                            }}>
                                {/* Representative Visual Element */}
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '5rem', opacity: 0.2 }}>{service.icon}</div>
                                    <div style={{ color: service.color, fontWeight: 700, letterSpacing: '2px', marginTop: '1rem' }}>AURA SYSTEM {index + 1}</div>
                                </div>
                            </div>
                        </motion.section>
                    ))}
                </div>

                <div style={{ marginTop: '8rem', textAlign: 'center', padding: '4rem', background: 'rgba(6, 182, 212, 0.02)', borderRadius: '40px', border: '1px solid rgba(6, 182, 212, 0.05)' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1.5rem' }}>Need Immediate Medical Hub Access?</h2>
                    <p style={{ color: '#cbd5e1', marginBottom: '2.5rem' }}>Our AI-curated hospital response team is standing by to assist with your specific healthcare requirements.</p>
                    <button
                        onClick={() => navigate('/command-center')}
                        className="btn-gradient"
                        style={{ padding: '1.2rem 4rem' }}
                    >
                        Connect to Command Center
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default HospitalServices;
