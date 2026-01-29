import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../App';
import Navbar from '../components/Navbar';
import { API_BASE_URL } from '../apiConfig';
import { motion, useMotionValue, useSpring } from 'framer-motion';
// removed footer icons

const Counter = ({ value, label, color, duration = 2 }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        const end = parseInt(value);
        if (start === end || isNaN(end)) {
            setCount(value || 0);
            return;
        }

        let timer = setInterval(() => {
            start += Math.ceil(end / (duration * 60));
            if (start >= end) {
                setCount(end);
                clearInterval(timer);
            } else {
                setCount(start);
            }
        }, 1000 / 60);

        return () => clearInterval(timer);
    }, [value, duration]);

    const formatValue = (v) => {
        if (typeof v === 'string' && v.includes('%')) return v;
        const num = parseInt(v);
        if (isNaN(num)) return v;
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M+';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K+';
        return num + (label === 'PATIENT SATISFACTION' ? '%' : '+');
    };

    return (
        <div style={{ textAlign: 'center' }}>
            <motion.div
                whileHover={{ scale: 1.1, y: -5 }}
                style={{
                    fontSize: '3.5rem', fontWeight: 900, color: '#fff',
                    textShadow: `0 0 20px ${color}, 0 0 40px ${color}66`,
                    marginBottom: '0.8rem', letterSpacing: '-1.5px',
                    fontFamily: "'Inter', sans-serif"
                }}
            >
                {formatValue(count)}
            </motion.div>
            <div style={{
                color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 800,
                letterSpacing: '3px', opacity: 0.8, textTransform: 'uppercase'
            }}>{label}</div>
        </div>
    );
};

const Home = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const videoRef = useRef(null);

    const [feedbackList, setFeedbackList] = useState([]);
    const [stats, setStats] = useState({
        activeUsers: 10000,
        expertDoctors: 500,
        medicinesDelivered: 1000000,
        patientSatisfaction: 99.9
    });
    const [currentBgIndex, setCurrentBgIndex] = useState(0);

    // Liquid Aura Mouse Tracking
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springX = useSpring(mouseX, { stiffness: 80, damping: 25 });
    const springY = useSpring(mouseY, { stiffness: 80, damping: 25 });

    const handleMouseMove = (e) => {
        const { clientX, clientY, currentTarget } = e;
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    };

    const heroImages = [
        'https://img.freepik.com/free-photo/blurred-background-modern-hospital-corridor_1170-1845.jpg',
        'https://img.freepik.com/free-photo/team-doctors-standing-corridor_1303-21199.jpg',
        'https://img.freepik.com/free-photo/hospital-room-interior_1170-2266.jpg',
        'https://img.freepik.com/free-photo/doctor-holding-stethoscope-hospital-background_23-2147983637.jpg'
    ];

    const nextSlide = () => {
        setCurrentBgIndex((prev) => (prev + 1) % heroImages.length);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            nextSlide();
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/feedback`);
                const data = await response.json();
                setFeedbackList(data);
            } catch (error) {
                console.error('Error fetching feedback:', error);
            }
        };
        const fetchStats = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/stats`);
                const data = await response.json();
                setStats(data);
            } catch (error) {
                console.error('Error fetching stats:', error);
            }
        };
        fetchFeedback();
        fetchStats();
    }, []);

    useEffect(() => {
        const iframe = videoRef.current;
        if (!iframe) return;

        const handleIntersection = ([entry]) => {
            if (entry.isIntersecting) {
                iframe.contentWindow?.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
            } else {
                iframe.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
            }
        };

        const observer = new IntersectionObserver(handleIntersection, {
            threshold: 0.1,
            rootMargin: '50px'
        });

        observer.observe(iframe);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="min-h-screen relative overflow-x-hidden" style={{ background: '#020617' }}>
            <Navbar />

            {/* Hero Section */}
            <section style={{
                height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
                textAlign: 'center', position: 'relative', overflow: 'hidden'
            }}>
                {heroImages.map((img, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{
                            opacity: index === currentBgIndex ? 1 : 0,
                            scale: index === currentBgIndex ? 1 : 1.1
                        }}
                        transition={{ opacity: { duration: 1.5 }, scale: { duration: 8 } }}
                        style={{
                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                            background: `url(${img}) center/cover no-repeat`,
                            zIndex: 0
                        }}
                    ></motion.div>
                ))}

                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.3))',
                    zIndex: 1
                }}></div>

                <div style={{ maxWidth: '900px', zIndex: 10, padding: '2rem', position: 'relative' }}>
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            fontSize: 'clamp(2.5rem, 8vw, 5rem)', marginBottom: '1.5rem', lineHeight: 1.1, fontWeight: 800,
                            color: '#ffffff', textShadow: '0 5px 15px rgba(0,0,0,0.3)'
                        }}
                    >
                        The Future of <br /><span className="text-gradient">Healthcare</span> is Here
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            fontSize: 'clamp(1rem, 3vw, 1.5rem)', color: '#f1f5f9', marginBottom: '3rem',
                            maxWidth: '700px', margin: '0 auto 3rem auto', fontWeight: 500
                        }}
                    >
                        Seamless appointments, AI-powered diagnostics, and instant medicine delivery. All in one unified platform.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}
                    >
                        <button onClick={() => navigate('/appointments')} className="btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 3rem' }}>
                            Book Appointment
                        </button>
                        <button onClick={() => navigate('/browse-store')} className="btn-outline" style={{ fontSize: '1.1rem', padding: '1rem 3rem', color: 'white', borderColor: 'white' }}>
                            Order Medicines
                        </button>
                    </motion.div>
                </div>

                <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', bottom: '30px', zIndex: 10 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                        <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
                    </svg>
                </motion.div>
            </section>

            {/* Organic Aurora Background */}
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
                <div style={{
                    position: 'absolute', top: '10%', left: '10%', width: '500px', height: '500px',
                    background: 'radial-gradient(circle, var(--primary-glow), transparent 70%)',
                    filter: 'blur(80px)', opacity: 0.15, animation: 'floatSlow 20s infinite ease-in-out'
                }}></div>
                <div style={{
                    position: 'absolute', bottom: '20%', right: '10%', width: '600px', height: '600px',
                    background: 'radial-gradient(circle, var(--secondary), transparent 70%)',
                    filter: 'blur(100px)', opacity: 0.1, animation: 'floatSlow 25s infinite ease-in-out reverse'
                }}></div>
            </div>

            {/* Wellness Impact Hub */}
            <section style={{ padding: '8rem 2rem', position: 'relative', background: '#030712', overflow: 'hidden', zIndex: 1 }}>
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'radial-gradient(at 0% 0%, rgba(var(--primary-rgb), 0.08), transparent 50%), radial-gradient(at 100% 100%, rgba(var(--secondary-rgb), 0.08), transparent 50%)',
                    pointerEvents: 'none'
                }}></div>

                <div style={{ maxWidth: '1300px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{
                            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem',
                            marginBottom: '6rem', background: 'rgba(255,255,255,0.02)', padding: '4rem',
                            borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(40px)',
                            boxShadow: '0 40px 100px -20px rgba(0,0,0,0.8), inset 0 0 20px rgba(255,255,255,0.02)'
                        }}
                    >
                        <Counter value={stats.activeUsers} label="ACTIVE USERS" color="#00f2fe" />
                        <Counter value={stats.expertDoctors} label="EXPERT DOCTORS" color="#4facfe" />
                        <Counter value={stats.medicinesDelivered} label="MEDICINES DELIVERED" color="#00f2fe" />
                        <Counter value={stats.patientSatisfaction} label="PATIENT SATISFACTION" color="#4facfe" />
                    </motion.div>

                    {/* Live Feedback Ticker */}
                    {feedbackList.length > 0 && (
                        <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem 0' }}>
                            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                                <span style={{
                                    color: 'var(--primary)', fontWeight: 800, letterSpacing: '4px',
                                    fontSize: '0.9rem', textTransform: 'uppercase'
                                }}>Live Experience Pulse</span>
                                <h3 style={{ fontSize: '2.5rem', color: '#fff', marginTop: '0.5rem', fontWeight: 300 }}>What our community says</h3>
                            </div>

                            <div className="feedback-container" style={{ display: 'flex', gap: '2rem', width: 'max-content', animation: 'marquee 40s linear infinite' }}>
                                {[...feedbackList, ...feedbackList].map((fb, i) => (
                                    <div key={i} style={{
                                        width: '350px', padding: '2.5rem', background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)',
                                        display: 'flex', flexDirection: 'column', gap: '1.5rem',
                                        backdropFilter: 'blur(10px)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{fb.name}</div>
                                            <div style={{ display: 'flex', gap: '2px' }}>
                                                {[...Array(5)].map((_, star) => (
                                                    <span key={star} style={{ color: star < fb.rating ? '#ffcc00' : '#334155', fontSize: '1rem' }}>★</span>
                                                ))}
                                            </div>
                                        </div>
                                        <p style={{ color: '#cbd5e1', fontStyle: 'italic', lineHeight: 1.6, margin: 0 }}>"{fb.message}"</p>
                                        <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>VERIFIED PATIENT ✔</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <style>{`
                    @keyframes marquee {
                        0% { transform: translateX(0); }
                        100% { transform: translateX(-50%); }
                    }
                    .feedback-container {
                        display: flex;
                        gap: 2rem;
                        width: max-content;
                        animation: marquee 40s linear infinite;
                    }
                    .feedback-container:hover {
                        animation-play-state: paused;
                    }
                `}</style>
            </section>

            {/* Hyper-Interactive Hub */}
            <div onMouseMove={handleMouseMove} style={{ position: 'relative', background: '#0a0f1a', overflow: 'hidden', padding: '8rem 1rem' }}>
                <motion.div style={{
                    position: 'absolute', width: '800px', height: '800px', left: springX, top: springY,
                    background: 'radial-gradient(circle, rgba(var(--primary-rgb), 0.12), transparent 70%)',
                    transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 1, filter: 'blur(100px)'
                }} />

                {/* How It Works */}
                <section style={{ position: 'relative', zIndex: 2, marginBottom: '10rem' }}>
                    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>
                        <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                            <h2 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 800 }}>How Aura Works</h2>
                            <p style={{ color: '#cbd5e1', fontSize: '1.2rem' }}>Experience healthcare reimagined through the lens of intelligence.</p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '3rem' }}>
                            {[
                                { step: '01', title: 'Interactive Diagnosis', desc: 'Engage with our AI-driven diagnostic engine for a rapid healthcare assessment.', color: 'var(--primary)' },
                                { step: '02', title: 'Consultation Excellence', desc: 'Bridge the gap between technology and human care with global medical experts.', color: 'var(--secondary)' },
                                { step: '03', title: 'Precision Logistics', desc: 'Secure the health services you need with automated, high-speed delivery networks.', color: 'var(--accent-neon)' }
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -15, scale: 1.05, rotateY: 8, rotateX: 4 }}
                                    className={`glass-panel card-hover-${i + 1}`}
                                    style={{ padding: '4rem 3rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    <div style={{
                                        width: '80px', height: '80px', background: item.color, borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2.5rem auto',
                                        fontSize: '2rem', fontWeight: 900, color: 'white', boxShadow: `0 0 40px ${item.color}66`
                                    }}>{item.step}</div>
                                    <h3 style={{ fontSize: '2rem', color: 'white', marginBottom: '1.2rem' }}>{item.title}</h3>
                                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem', lineHeight: 1.8 }}>{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Intelligent Ecosystem */}
                <section id="features" style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>
                        <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                            <h2 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 800 }}>Intelligent Ecosystem</h2>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '3rem' }}>
                            {[
                                { icon: '🤖', title: '3D Anatomy Engine', desc: 'Visualize and diagnose with a real-time, high-fidelity 3D anatomical modeling system.', link: '/anatomy' },
                                { icon: '📦', title: 'Autonomous Pharmacy', desc: 'Integrate into a high-speed pharmacy network with predictive inventory management.', link: '/browse-store' },
                                { icon: '🏥', title: 'Universal Care Hub', desc: 'Instant orchestration of healthcare services across our decentralized care protocols.', link: '/appointments' }
                            ].map((feature, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ scale: 1.05, rotateY: -8, y: -10 }}
                                    className={`glass-panel card-hover-${i + 4}`}
                                    style={{ padding: '3.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    <div style={{ fontSize: '3.5rem', marginBottom: '2rem' }}>{feature.icon}</div>
                                    <h3 style={{ fontSize: '2.2rem', color: 'white', marginBottom: '1.2rem' }}>{feature.title}</h3>
                                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>{feature.desc}</p>
                                    <Link to={feature.link} style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'none', fontSize: '1rem', letterSpacing: '1px' }}>
                                        ACCESS SYSTEM →
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* Experience Aura Video */}
            <section style={{ height: '100vh', width: '100%', background: '#000', position: 'relative', overflow: 'hidden' }}>
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 1,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.4)', textAlign: 'center', padding: '0 2rem'
                }}>
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}>
                        <h2 className="text-gradient" style={{ fontSize: '4.5rem', fontWeight: 900, marginBottom: '1rem' }}>Experience Aura</h2>
                        <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 300, opacity: 0.8 }}>The definitive healthcare experience.</p>
                    </motion.div>
                </div>

                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
                    <iframe
                        ref={videoRef}
                        src="https://www.youtube.com/embed/nEahhnk3VvM?enablejsapi=1&autoplay=1&mute=1&controls=0&loop=1&playlist=nEahhnk3VvM&rel=0"
                        title="Experience Aura Health"
                        style={{
                            width: '100vw',
                            height: '56.25vw',
                            minHeight: '100vh',
                            minWidth: '177.77vh',
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            border: 'none',
                            pointerEvents: 'none'
                        }}
                        allow="autoplay; encrypted-media"
                    />
                </div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '20vh', background: 'linear-gradient(to top, #020617, transparent)', zIndex: 2 }}></div>
            </section>

            {/* Footer removed, handled by Layout */}
        </div>
    );
};

export default Home;
