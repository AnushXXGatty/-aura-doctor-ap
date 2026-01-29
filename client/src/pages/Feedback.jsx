import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';
import AuthModal from '../components/AuthModal';

const Feedback = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [feedbackList, setFeedbackList] = useState([]);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        rating: 5,
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [hoveredStar, setHoveredStar] = useState(0);

    useEffect(() => {
        fetchFeedback();
    }, []);

    const fetchFeedback = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/feedback`);
            const data = await response.json();
            setFeedbackList(data);
        } catch (error) {
            console.error('Error fetching feedback:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check if user is logged in
        if (!user) {
            setShowAuthModal(true);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    userId: user?.id || null
                })
            });

            if (response.ok) {
                setSubmitted(true);
                // Optimistic update
                const newFeedback = {
                    ...formData,
                    id: Date.now(),
                    timestamp: new Date().toISOString()
                };
                setFeedbackList([newFeedback, ...feedbackList]);

                setFormData({ name: user?.name || '', email: user?.email || '', rating: 5, message: '' });
                setTimeout(() => setSubmitted(false), 3000);
            }
        } catch (error) {
            console.error('Error submitting feedback:', error);
        }
    };

    const renderStars = (rating, interactive = false) => {
        return [...Array(5)].map((_, i) => (
            <span
                key={i}
                onClick={() => interactive && setFormData({ ...formData, rating: i + 1 })}
                onMouseEnter={() => interactive && setHoveredStar(i + 1)}
                onMouseLeave={() => interactive && setHoveredStar(0)}
                style={{
                    fontSize: interactive ? '2.5rem' : '1.2rem',
                    cursor: interactive ? 'pointer' : 'default',
                    color: (interactive ? (hoveredStar || formData.rating) : rating) > i
                        ? '#fbbf24'
                        : '#475569',
                    transition: 'all 0.2s',
                    display: 'inline-block',
                    transform: interactive && (hoveredStar > i || formData.rating > i)
                        ? 'scale(1.2) rotate(10deg)'
                        : 'scale(1)',
                    textShadow: (interactive ? (hoveredStar || formData.rating) : rating) > i
                        ? '0 0 10px rgba(251, 191, 36, 0.5)'
                        : 'none'
                }}
            >
                ★
            </span>
        ));
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg-dark)',
            padding: '4rem 2rem',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <button
                onClick={() => navigate(-1)}
                style={{
                    position: 'absolute', top: '20px', left: '20px', zIndex: 100,
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
                    background: 'rgba(255,255,255,0.1)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
                    color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                    backdropFilter: 'blur(10px)', transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
                ← Back
            </button>
            {/* Background Decorations */}
            <div style={{
                position: 'fixed', top: '10%', left: '-5%', width: '400px', height: '400px',
                background: 'radial-gradient(circle, var(--primary-glow), transparent 70%)',
                filter: 'blur(80px)', opacity: 0.3, zIndex: 0
            }}></div>
            <div style={{
                position: 'fixed', bottom: '10%', right: '-5%', width: '400px', height: '400px',
                background: 'radial-gradient(circle, var(--secondary), transparent 70%)',
                filter: 'blur(80px)', opacity: 0.2, zIndex: 0
            }}></div>

            {/* Floating Stars */}
            <div style={{ position: 'absolute', top: '15%', left: '10%', fontSize: '4rem', opacity: 0.1, animation: 'pulse 3s infinite' }}>✨</div>
            <div style={{ position: 'absolute', bottom: '20%', right: '15%', fontSize: '3rem', opacity: 0.1, animation: 'float 5s infinite' }}>💫</div>

            <style>{`
                @keyframes pulse { 0%, 100% { opacity: 0.1; scale: 1; } 50% { opacity: 0.3; scale: 1.2; } }
                @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
            `}</style>

            <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '4rem', animation: 'fadeInUp 0.8s ease-out' }}>
                    <h1 className="text-gradient" style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 800 }}>
                        We Value Your Feedback
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                        Help us improve our services by sharing your experience with Aura Health Platform
                    </p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '2rem',
                    marginBottom: '4rem'
                }}>
                    {/* Feedback Form - Premium Gold Card */}
                    <div className="glass-panel" style={{
                        padding: '3rem',
                        animation: 'slideUp 0.8s ease-out 0.2s backwards',
                        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.95))',
                        border: '1px solid var(--primary)',
                        boxShadow: '0 25px 50px -12px var(--primary-glow)'
                    }}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: '#f1f5f9' }}>
                            Share Your Experience
                        </h2>

                        {submitted && (
                            <div style={{
                                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05))',
                                border: '1px solid rgba(34, 197, 94, 0.3)',
                                padding: '1rem',
                                borderRadius: '12px',
                                marginBottom: '2rem',
                                color: '#16a34a',
                                animation: 'scaleIn 0.5s ease-out'
                            }}>
                                ✓ Thank you for your feedback!
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Name</label>
                                <input
                                    type="text" required value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    style={{
                                        width: '100%', padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px', color: 'white', fontSize: '1rem', transition: 'all 0.3s',
                                        outline: 'none'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Email</label>
                                <input
                                    type="email" required value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    style={{
                                        width: '100%', padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px', color: 'white', fontSize: '1rem', transition: 'all 0.3s',
                                        outline: 'none'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '1rem', color: '#94a3b8' }}>Rating</label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>{renderStars(formData.rating, true)}</div>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Feedback</label>
                                <textarea
                                    required value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    rows="4"
                                    style={{
                                        width: '100%', padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px', color: 'white', fontSize: '1rem', transition: 'all 0.3s',
                                        outline: 'none'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>

                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1rem' }}>
                                Submit Feedback
                            </button>
                        </form>
                    </div>

                    {/* Stats & List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {/* Stats Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', animation: 'scaleIn 0.5s 0.2s backwards' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>{feedbackList.length}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Reviews</div>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', animation: 'scaleIn 0.5s 0.3s backwards' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fbbf24' }}>
                                    {feedbackList.length > 0 ? (feedbackList.reduce((a, b) => a + b.rating, 0) / feedbackList.length).toFixed(1) : '0.0'}
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Average Rating</div>
                            </div>
                        </div>

                        {/* Recent Feedback List - Dark Glass Bubble */}
                        <div className="glass-panel" style={{
                            padding: '2rem', flex: 1, overflowY: 'auto', maxHeight: '500px',
                            animation: 'slideUp 0.8s ease-out 0.4s backwards',
                            background: 'rgba(15, 23, 42, 0.6)',
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}>
                            <h3 style={{ marginBottom: '1.5rem', color: 'white' }}>Recent Reviews</h3>
                            {feedbackList.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No reviews yet.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    {feedbackList.map((fb, i) => (
                                        <div key={fb.id || i} style={{
                                            paddingBottom: '1.5rem',
                                            borderBottom: i !== feedbackList.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <div style={{ fontWeight: 'bold', color: 'white' }}>{fb.name}</div>
                                                <div style={{ color: '#fbbf24' }}>{'★'.repeat(fb.rating)}</div>
                                            </div>
                                            <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5', fontStyle: 'italic' }}>"{fb.message}"</p>
                                            <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '0.5rem', textAlign: 'right' }}>
                                                {fb.timestamp ? new Date(fb.timestamp).toLocaleDateString() : 'Just now'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Auth Modal for Login Prompt */}
            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Login to Share Feedback"
                message="Please sign in to your Aura account to submit your valuable feedback. Your voice helps us improve!"
            />
        </div>
    );
};

export default Feedback;
