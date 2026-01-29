import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

const Navbar = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            zIndex: 1000,
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '1rem 3rem',
            boxSizing: 'border-box',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            marginBottom: '0'
        }}>
            {/* Logo Section */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '35px', height: '35px', background: 'linear-gradient(135deg, var(--accent-neon), var(--primary))', borderRadius: '50%' }}></div>
                    <span className="text-gradient" style={{ fontSize: '1.8rem', fontWeight: '800', letterSpacing: '-0.5px' }}>AURA</span>
                </Link>
            </div>

            {/* Links Section */}
            <div style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/appointments" className="nav-link">Appointments</Link>
                <Link to="/browse-store" className="nav-link">Pharmacy</Link>
                <Link to="/about" className="nav-link">About Us</Link>
                <Link to="/feedback" className="nav-link">Feedback</Link>

                {user ? (
                    user.role === 'admin' ? (
                        <button onClick={() => { localStorage.clear(); window.location.href = '/'; }} className="btn-primary" style={{ padding: '0.7rem 2rem', background: '#ef4444' }}>
                            Logout
                        </button>
                    ) : (
                        <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ padding: '0.7rem 2rem', fontSize: '0.9rem', borderRadius: '30px' }}>
                            Dashboard
                        </button>
                    )
                ) : (
                    <button onClick={() => navigate('/auth')} className="btn-primary" style={{ padding: '0.7rem 2rem', fontSize: '0.9rem', borderRadius: '30px' }}>
                        Sign In
                    </button>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
