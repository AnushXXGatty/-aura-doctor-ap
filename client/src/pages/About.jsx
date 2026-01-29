import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const About = () => {
    const navigate = useNavigate();
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const stats = [
        { label: 'Active Users', value: '50K+', icon: '👥' },
        { label: 'Verified Doctors', value: '1.2K+', icon: '⚕️' },
        { label: 'Cities Covered', value: '85+', icon: '📍' },
        { label: 'Support 24/7', value: '100%', icon: '⏰' }
    ];

    const values = [
        { title: 'Compassion', desc: 'At the heart of every algorithm is a human being. We prioritize empathy in every interaction.', icon: '❤️' },
        { title: 'Innovation', desc: "We don't follow trends; we set them. Our AI is built to anticipate and adapt to your needs.", icon: '🚀' },
        { title: 'Integrity', desc: 'Your data, your health, your trust. We maintain the highest standards of medical ethics.', icon: '🛡️' }
    ];

    const leaders = [
        { name: 'Dr. Sarah Chen', role: 'Chief Medical Officer', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1470&auto=format&fit=crop' },
        { name: 'Marcus Riviera', role: 'Head of AI Engineering', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1470&auto=format&fit=crop' },
        { name: 'Elena Gilbert', role: 'Patient Experience Lead', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1471&auto=format&fit=crop' }
    ];

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-dark)', color: 'white', overflowX: 'hidden' }}>
            {/* Interactive Background Glows */}
            <div style={{
                position: 'fixed',
                top: mousePos.y - 300,
                left: mousePos.x - 300,
                width: '600px',
                height: '600px',
                background: 'radial-gradient(circle, var(--primary-glow), transparent 70%)',
                filter: 'blur(150px)',
                opacity: 0.15,
                zIndex: 0,
                pointerEvents: 'none',
                transition: 'transform 0.2s ease-out'
            }}></div>

            {/* Hero Section */}
            <section style={{
                padding: '12rem 2rem 8rem 2rem',
                textAlign: 'center',
                position: 'relative',
                zIndex: 1,
                background: 'linear-gradient(to bottom, rgba(2, 6, 23, 0.8), transparent)'
            }}>
                <div className="animate-slide-up" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '3rem' }}>
                        <button
                            onClick={() => navigate(-1)}
                            className="btn-outline"
                            style={{
                                padding: '0.6rem 1.5rem', fontSize: '1rem', borderRadius: '50px',
                                border: '1px solid var(--glass-border)',
                                transition: 'all 0.3s'
                            }}
                            onMouseOver={e => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.borderColor = 'var(--primary)';
                            }}
                            onMouseOut={e => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.borderColor = 'var(--glass-border)';
                            }}
                        >
                            ← Back
                        </button>
                    </div>
                    <span className="text-gradient" style={{
                        fontSize: '1.1rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.5rem', display: 'block'
                    }}>
                        Our Evolution
                    </span>
                    <h1 style={{ fontSize: '5.5rem', fontWeight: 900, marginBottom: '2.5rem', lineHeight: 1, letterSpacing: '-2px' }}>
                        Redefining the <br /><span className="text-gradient">Pulse</span> of Care
                    </h1>
                    <p style={{ fontSize: '1.5rem', color: '#cbd5e1', maxWidth: '800px', margin: '0 auto 5rem auto', lineHeight: 1.6 }}>
                        Aura was born from a simple question: Can technology make healthcare feel more human? Today, we serve thousands, merging AI intelligence with compassionate medical expertise.
                    </p>

                    {/* Parallax Floating Elements */}
                    <div style={{ position: 'absolute', top: '20%', left: '5%', opacity: 0.1, animation: 'float 6s infinite ease-in-out' }}>
                        <div style={{ fontSize: '8rem' }}>🧬</div>
                    </div>
                    <div style={{ position: 'absolute', bottom: '10%', right: '5%', opacity: 0.1, animation: 'float 8s infinite ease-in-out reverse' }}>
                        <div style={{ fontSize: '10rem' }}>⚛️</div>
                    </div>
                </div>

                {/* Stat Grid with Interaction */}
                <div className="animate-slide-up" style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '2.5rem', maxWidth: '1200px', margin: '0 auto', animationDelay: '0.2s'
                }}>
                    {stats.map((stat, idx) => (
                        <div key={idx} className="glass-panel" style={{
                            padding: '3rem 2rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)',
                            position: 'relative', overflow: 'hidden', transition: 'all 0.4s'
                        }}
                            onMouseOver={e => {
                                e.currentTarget.style.transform = 'translateY(-15px) scale(1.05)';
                                e.currentTarget.style.boxShadow = '0 20px 40px rgba(99, 102, 241, 0.2)';
                            }}
                            onMouseOut={e => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}>
                            <div className="card-glow" style={{ opacity: 0.2 }}></div>
                            <div style={{ fontSize: '3rem', marginBottom: '1.5rem', opacity: 0.8 }}>{stat.icon}</div>
                            <div className="text-gradient" style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.5rem' }}>{stat.value}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '1.1rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Core Values Section */}
            <section style={{ padding: '10rem 2rem', background: 'rgba(255,255,255,0.02)', position: 'relative', zIndex: 1 }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
                        <h2 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>What Drives Us</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                            Our principles aren't just words; they are the architectural blueprints of our platform.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3rem' }}>
                        {values.map((val, idx) => (
                            <div key={idx} className="glass-panel"
                                style={{ padding: '3rem', position: 'relative', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                onMouseOver={e => {
                                    e.currentTarget.style.transform = 'scale(1.03)';
                                    e.currentTarget.querySelector('.icon-circle').style.transform = 'rotate(360deg) scale(1.2)';
                                }}
                                onMouseOut={e => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.querySelector('.icon-circle').style.transform = 'rotate(0deg) scale(1)';
                                }}
                            >
                                <div className="icon-circle" style={{
                                    width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-glow)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
                                    marginBottom: '2rem', transition: 'all 0.6s'
                                }}>
                                    {val.icon}
                                </div>
                                <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1.5rem' }}>{val.title}</h3>
                                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>{val.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Split Media Section */}
            <section style={{ padding: '10rem 2rem', position: 'relative', zIndex: 1 }}>
                <div style={{
                    maxWidth: '1200px', margin: '0 auto', display: 'grid',
                    gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'center'
                }}>
                    <div className="animate-float" style={{ position: 'relative' }}>
                        <div className="glass-panel" style={{
                            borderRadius: '40px', overflow: 'hidden', height: '600px', transition: 'all 0.5s',
                            border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 40px 100px -20px rgba(0,0,0,0.8)'
                        }}>
                            <img
                                src="https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=1632&auto=format&fit=crop"
                                alt="Innovation Lab"
                                style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7)', transition: 'transform 0.8s' }}
                                onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                            />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(45deg, rgba(99, 102, 241, 0.4), transparent)' }}></div>
                        </div>
                        <div className="glass-panel animate-slide-up" style={{
                            position: 'absolute', bottom: '-40px', right: '-40px', padding: '3rem', maxWidth: '300px', zIndex: 2,
                            background: 'rgba(15, 23, 42, 0.9)', transition: 'all 0.4s'
                        }}
                            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-10px)'}
                            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                            <h4 className="text-gradient" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Global Reach</h4>
                            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>Currently powering medical operations across 4 continents and 12 countries.</p>
                        </div>
                    </div>

                    <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <h2 className="text-gradient" style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '2.5rem' }}>
                            Advanced <br /> Diagnostics
                        </h2>
                        <p style={{ color: '#cbd5e1', fontSize: '1.2rem', lineHeight: 1.8, marginBottom: '3rem', fontWeight: 500 }}>
                            Our platform integrates direct lab results with AI analysis to provide a 360-degree view of your health portfolio. We're not just looking at data; we're looking at you.
                        </p>
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {['Real-time health monitoring', 'Secure data encryption', 'Instant doctor feedback'].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', transition: 'all 0.3s', cursor: 'default' }}
                                    onMouseOver={e => e.currentTarget.style.marginLeft = '10px'}
                                    onMouseOut={e => e.currentTarget.style.marginLeft = '0'}>
                                    <div style={{ color: 'var(--accent-neon)', fontWeight: 800 }}>✓</div>
                                    <span style={{ fontWeight: 600, color: '#f1f5f9' }}>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* NEW: Evolution Timeline Section */}
            <section style={{ padding: '8rem 2rem', background: 'rgba(30, 41, 59, 0.4)', position: 'relative' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                        <h2 className="text-gradient" style={{ fontSize: '3rem', fontWeight: 800 }}>Our Journey</h2>
                    </div>

                    <div style={{ position: 'relative', paddingLeft: '50px' }}>
                        {/* Vertical Line */}
                        <div style={{ position: 'absolute', left: '19px', top: 0, bottom: 0, width: '2px', background: 'var(--primary)', opacity: 0.3 }}></div>

                        {[
                            { year: '2023', title: 'The Inception', desc: 'Aura founded by a team of doctors and AI engineers.' },
                            { year: '2024', title: 'AI Integration', desc: 'Launched our proprietary symptom checker with 98% accuracy.' },
                            { year: '2025', title: 'Global Expansion', desc: 'Expanding to 3 new continents and launching drone delivery.' }
                        ].map((item, i) => (
                            <div key={i} style={{ marginBottom: '4rem', position: 'relative' }}>
                                <div style={{
                                    position: 'absolute', left: '-40px', width: '20px', height: '20px',
                                    background: 'var(--primary)', borderRadius: '50%', border: '4px solid #0f172a',
                                    boxShadow: '0 0 15px var(--primary)'
                                }}></div>
                                <div className="glass-panel" style={{
                                    padding: '2rem', marginLeft: '20px',
                                    background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.05)',
                                    transition: 'transform 0.3s'
                                }}
                                    onMouseOver={e => e.currentTarget.style.transform = 'translateX(10px)'}
                                    onMouseOut={e => e.currentTarget.style.transform = 'translateX(0)'}
                                >
                                    <span style={{ color: 'var(--accent-neon)', fontWeight: '800', fontSize: '1.2rem', display: 'block', marginBottom: '0.5rem' }}>{item.year}</span>
                                    <h3 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '0.5rem' }}>{item.title}</h3>
                                    <p style={{ color: '#cbd5e1' }}>{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Leadership Section - Interaction Enhanced */}
            <section style={{ padding: '8rem 2rem', position: 'relative', zIndex: 1 }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
                        <h2 className="text-gradient" style={{ fontSize: '3.5rem', fontWeight: 800 }}>Visionary Leadership</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem' }}>
                        {leaders.map((person, i) => (
                            <div key={i} className="glass-panel feature-card"
                                style={{ padding: '0', overflow: 'hidden', animationDelay: `${i * 0.2}s` }}>
                                <div style={{ height: '350px', overflow: 'hidden' }}>
                                    <img src={person.img} alt={person.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s' }}
                                        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.15) rotate(2deg)'}
                                        onMouseOut={e => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
                                    />
                                </div>
                                <div style={{ padding: '2.5rem' }}>
                                    <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>{person.name}</h3>
                                    <p className="text-gradient" style={{ fontWeight: 700, marginBottom: '1rem' }}>{person.role}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Pioneering new ways to deliver specialized care via digital networks.</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section style={{ padding: '12rem 2rem', position: 'relative' }}>
                <div className="glass-panel" style={{
                    maxWidth: '1200px', margin: '0 auto', padding: '8rem 2rem', textAlign: 'center',
                    background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.1), transparent)',
                    borderRadius: '60px', transition: 'all 0.6s'
                }}
                    onMouseOver={e => e.currentTarget.style.background = 'radial-gradient(circle at center, rgba(99, 102, 241, 0.2), transparent)'}
                    onMouseOut={e => e.currentTarget.style.background = 'radial-gradient(circle at center, rgba(99, 102, 241, 0.1), transparent)'}>
                    <h2 style={{ fontSize: '4.5rem', fontWeight: 900, marginBottom: '2.5rem' }}>Join the Movement</h2>
                    <p style={{ fontSize: '1.4rem', color: 'var(--text-muted)', marginBottom: '4rem', maxWidth: '700px', margin: '0 auto 4rem auto' }}>
                        The future of healthcare isn't a destination; it's a collective journey. Be a part of the AURA evolution today.
                    </p>
                    <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/auth')} className="btn-primary" style={{ padding: '1.2rem 3rem', fontSize: '1.1rem' }}>Get Started Now</button>
                        <button onClick={() => navigate('/')} className="btn-outline" style={{ padding: '1.2rem 4rem', fontSize: '1.2rem' }}>View Features</button>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default About;
