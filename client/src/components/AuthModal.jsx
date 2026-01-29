import React from 'react';
import { useNavigate } from 'react-router-dom';

const AuthModal = ({ isOpen, onClose, title = "Login Required", message = "Please log in to your account to continue with this action." }) => {
    const navigate = useNavigate();

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
            animation: 'fadeIn 0.3s ease'
        }}>
            <div className="glass-panel" style={{
                padding: '3rem', maxWidth: '450px', width: '90%', textAlign: 'center',
                border: '1px solid rgba(255,255,255,0.1)', position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                background: 'rgba(15, 23, 42, 0.9)',
                borderRadius: '30px'
            }}>
                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: '20px', right: '20px',
                        background: 'transparent', border: 'none', color: '#cbd5e1',
                        fontSize: '1.5rem', cursor: 'pointer', transition: 'color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.color = 'white'}
                    onMouseOut={(e) => e.target.style.color = '#94a3b8'}
                >
                    &times;
                </button>

                {/* Icon/Visual */}
                <div style={{
                    width: '80px', height: '80px', background: 'rgba(99, 102, 241, 0.1)',
                    borderRadius: '20px', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', margin: '0 auto 1.5rem',
                    boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)'
                }}>
                    <span style={{ fontSize: '2.5rem' }}>🔐</span>
                </div>

                <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '1rem' }}>{title}</h2>
                <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
                    {message}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <button
                        onClick={() => { onClose(); navigate('/auth'); }}
                        className="btn-primary"
                        style={{ padding: '1rem', fontSize: '1.1rem', borderRadius: '15px' }}
                    >
                        Sign In / Register ✨
                    </button>
                    <button
                        onClick={onClose}
                        className="btn-outline"
                        style={{ padding: '1rem', fontSize: '1.1rem', borderRadius: '15px', borderColor: 'rgba(255,255,255,0.1)' }}
                    >
                        Maybe Later
                    </button>
                </div>

                <style>{`
                    @keyframes fadeIn {
                        from { opacity: 0; transform: scale(0.95); }
                        to { opacity: 1; transform: scale(1); }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default AuthModal;
