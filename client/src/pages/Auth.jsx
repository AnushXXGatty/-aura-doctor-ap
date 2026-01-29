import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';
import { Eye, EyeOff } from 'lucide-react';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        email: '', password: '', name: '', phone: '', language: 'en'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const endpoint = isLogin ? '/api/login' : '/api/register';

        // Cleanup inputs
        const processedData = {
            ...formData,
            email: formData.email.trim().toLowerCase()
        };

        try {
            const res = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(processedData)
            });

            if (res.ok) {
                const data = await res.json();
                login(data.token, data.user);
            } else {
                const errorMsg = await res.text();
                alert(errorMsg || "Authentication failed. Please check your credentials.");
            }
        } catch (err) {
            console.error(err);
            alert(`Connection error: Unable to reach the server at ${API_BASE_URL}. Ensure the backend is running.`);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '400px', padding: '2rem' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--primary)' }}>
                    {isLogin ? 'Welcome Back' : 'Join Aura'}
                </h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {!isLogin && (
                        <>
                            <input
                                type="text" placeholder="Full Name" required
                                className="glass-panel"
                                style={{ padding: '12px', color: 'white' }}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                            <input
                                type="text" placeholder="Phone Number" required
                                className="glass-panel"
                                style={{ padding: '12px', color: 'white' }}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </>
                    )}
                    <input
                        type="email" placeholder="Email" required
                        className="glass-panel"
                        style={{ padding: '12px', color: 'white' }}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password" required
                            className="glass-panel"
                            style={{ padding: '12px', paddingRight: '45px', color: 'white', width: '100%' }}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                color: '#cbd5e1',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                        {isLogin ? 'Login' : 'Register'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#888', cursor: 'pointer' }}
                    onClick={() => setIsLogin(!isLogin)}>
                    {isLogin ? "New here? Create account" : "Already have an account? Login"}
                </p>
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>Back</button>
                </div>
            </div>
        </div>
    );
};

export default Auth;
