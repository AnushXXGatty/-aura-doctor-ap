import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Facebook, Twitter, Instagram, Linkedin, Heart, Shield, Activity, Globe } from 'lucide-react';

const Footer = () => {
    const socialIcons = [
        { Icon: Facebook, color: '#1877F2', name: 'Facebook', url: 'https://facebook.com/aurahealth' },
        { Icon: Twitter, color: '#1DA1F2', name: 'Twitter', url: 'https://twitter.com/aurahealth' },
        { Icon: Instagram, color: '#E4405F', name: 'Instagram', url: 'https://instagram.com/aurahealth' },
        { Icon: Linkedin, color: '#0A66C2', name: 'LinkedIn', url: 'https://linkedin.com/company/aurahealth' },
    ];

    const flyingVariants = {
        animate: (i) => ({
            y: [0, -15, 0],
            x: [0, i % 2 === 0 ? 10 : -10, 0],
            transition: {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5
            }
        })
    };

    return (
        <footer style={{
            background: '#0f172a',
            padding: '8rem 2rem 4rem 2rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Accent */}
            <div style={{
                position: 'absolute',
                top: '-10%',
                right: '-5%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(99, 102, 241, 0.03), transparent 70%)',
                filter: 'blur(80px)',
                pointerEvents: 'none'
            }}></div>

            <div style={{
                maxWidth: '1400px',
                margin: '0 auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '4rem',
                position: 'relative',
                zIndex: 1
            }}>
                {/* Column 1: Brand */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
                >
                    <div>
                        <h2 className="text-gradient" style={{ fontSize: '3.5rem', marginBottom: '0.5rem', fontWeight: 900, letterSpacing: '-1px' }}>AURA</h2>
                        <div style={{ height: '4px', width: '60px', background: 'linear-gradient(90deg, var(--primary), transparent)', borderRadius: '2px' }}></div>
                    </div>
                    <p style={{ color: '#cbd5e1', maxWidth: '400px', lineHeight: 2, fontSize: '1.1rem', fontWeight: 400 }}>
                        Revolutionizing healthcare through the synergy of AI intelligence, cutting-edge medical science, and human-centric design.
                    </p>
                    <div style={{ display: 'flex', gap: '1.5rem', color: '#94a3b8' }}>
                        <Link to="/privacy">
                            <motion.div
                                whileHover={{
                                    scale: 1.2,
                                    color: '#6366f1',
                                    filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.5))',
                                    rotateY: 180
                                }}
                                transition={{ duration: 0.6 }}
                            >
                                <Shield size={22} title="Aura Security Shield" />
                            </motion.div>
                        </Link>
                        <Link to="/terms">
                            <motion.div
                                whileHover={{
                                    scale: 1.2,
                                    color: '#10b981',
                                    filter: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))'
                                }}
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <Activity size={22} title="Medical Protocol Pulse" />
                            </motion.div>
                        </Link>
                        <Link to="/cookies">
                            <motion.div
                                whileHover={{
                                    scale: 1.2,
                                    color: '#f59e0b',
                                    filter: 'drop-shadow(0 0 8px rgba(245, 158, 11, 0.5))',
                                    rotate: 360
                                }}
                                transition={{ duration: 0.8 }}
                            >
                                <Globe size={22} title="Global Data Compliance" />
                            </motion.div>
                        </Link>
                    </div>
                </motion.div>

                {/* Column 2: System Core */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                >
                    <h4 style={{ color: 'var(--text-main)', marginBottom: '2.5rem', letterSpacing: '3px', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase' }}>System Core</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {[
                            { name: 'Home', path: '/' },
                            { name: 'Appointments', path: '/appointments' },
                            { name: 'Pharmacy Hub', path: '/browse-store' },
                            { name: 'Patient Reviews', path: '/feedback' },
                            { name: 'Interactive Anatomy', path: '/anatomy' }
                        ].map((link, i) => (
                            <li key={i}>
                                <Link
                                    to={link.path}
                                    style={{
                                        color: '#cbd5e1',
                                        textDecoration: 'none',
                                        fontSize: '1rem',
                                        fontWeight: 500,
                                        transition: 'all 0.3s ease',
                                        display: 'inline-block'
                                    }}
                                    onMouseOver={e => {
                                        e.currentTarget.style.color = 'var(--primary)';
                                        e.currentTarget.style.transform = 'translateX(10px)';
                                    }}
                                    onMouseOut={e => {
                                        e.currentTarget.style.color = '#94a3b8';
                                        e.currentTarget.style.transform = 'translateX(0)';
                                    }}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* Column 3: Hospital & Services */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                >
                    <h4 style={{ color: 'var(--text-main)', marginBottom: '2.5rem', letterSpacing: '3px', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase' }}>Hospital & Services</h4>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {[
                            { name: 'Find a Hospital', path: '/hospital-services#find-hospital' },
                            { name: 'Emergency Care', path: '/hospital-services#emergency' },
                            { name: 'Lab Locations', path: '/hospital-services#labs' },
                            { name: 'Specialist Search', path: '/hospital-services#specialists' },
                            { name: 'Insurance Partners', path: '/hospital-services#partners' }
                        ].map((link, i) => (
                            <li key={i}>
                                <Link
                                    to={link.path}
                                    style={{
                                        color: '#cbd5e1',
                                        textDecoration: 'none',
                                        fontSize: '1rem',
                                        fontWeight: 500,
                                        transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                        display: 'inline-block',
                                        position: 'relative'
                                    }}
                                    onMouseOver={e => {
                                        e.currentTarget.style.color = '#06b6d4';
                                        e.currentTarget.style.transform = 'translateX(15px) scale(1.05)';
                                        e.currentTarget.style.textShadow = '0 0 10px rgba(6, 182, 212, 0.5)';
                                    }}
                                    onMouseOut={e => {
                                        e.currentTarget.style.color = '#94a3b8';
                                        e.currentTarget.style.transform = 'translateX(0) scale(1)';
                                        e.currentTarget.style.textShadow = 'none';
                                    }}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* Column 4: Social Pulse */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    style={{ textAlign: 'center' }}
                >
                    <h4 style={{ color: 'var(--text-main)', marginBottom: '3rem', letterSpacing: '3px', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase' }}>Social Pulse</h4>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '2rem',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        padding: '1rem'
                    }}>
                        {socialIcons.map(({ Icon, color, name, url }, i) => (
                            <motion.a
                                key={name}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                custom={i}
                                variants={flyingVariants}
                                animate="animate"
                                whileHover={{
                                    scale: 1.3,
                                    rotate: [0, -10, 10, 0],
                                    color: color,
                                    filter: `drop-shadow(0 0 15px ${color})`
                                }}
                                style={{
                                    color: 'var(--text-muted)',
                                    textDecoration: 'none',
                                    padding: '12px',
                                    background: 'rgba(15, 23, 42, 0.03)',
                                    borderRadius: '15px',
                                    border: '1px solid rgba(0, 0, 0, 0.05)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'background 0.3s ease, border 0.3s ease'
                                }}
                                onMouseOver={e => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                                    e.currentTarget.style.borderColor = color;
                                }}
                                onMouseOut={e => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                }}
                            >
                                <Icon size={28} />
                            </motion.a>
                        ))}
                    </div>
                    <div style={{ marginTop: '3rem', color: '#475569', fontSize: '0.9rem', fontWeight: 600 }}>
                        JOIN OUR COMMUNITY
                    </div>
                </motion.div>
            </div>

            <div style={{
                maxWidth: '1400px',
                margin: '5rem auto 0 auto',
                paddingTop: '3rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '2rem'
            }}>
                <div style={{ color: '#475569', fontSize: '0.9rem' }}>
                    &copy; 2026 AURA HEALTH SYSTEMS. ALL RIGHTS RESERVED.
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {[
                        { name: 'PRIVACY POLICY', path: '/privacy' },
                        { name: 'TERMS OF SERVICE', path: '/terms' },
                        { name: 'COOKIE POLICY', path: '/cookies' }
                    ].map((item, i) => (
                        <Link
                            key={i}
                            to={item.path}
                            style={{
                                color: '#94a3b8',
                                textDecoration: 'none',
                                fontSize: '0.85rem',
                                fontWeight: 800,
                                letterSpacing: '1px',
                                padding: '0.8rem 1.5rem',
                                borderRadius: '12px',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.05)',
                                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                display: 'inline-block'
                            }}
                            onMouseOver={e => {
                                e.currentTarget.style.color = '#fff';
                                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                                e.currentTarget.style.borderColor = 'var(--primary)';
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 10px 20px rgba(99, 102, 241, 0.1)';
                            }}
                            onMouseOut={e => {
                                e.currentTarget.style.color = '#64748b';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
            </div>

            {/* Added for interactive feel */}
            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{
                    position: 'absolute',
                    bottom: '2rem',
                    right: '2rem',
                    color: 'var(--primary)',
                    opacity: 0.3
                }}
            >
                <Heart size={24} fill="currentColor" />
            </motion.div>
        </footer>
    );
};

export default Footer;
