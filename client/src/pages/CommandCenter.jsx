import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Activity, Zap, MessageSquare, Send, X, Terminal, Heart, Thermometer, Droplets } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { API_BASE_URL } from '../apiConfig';

const CommandCenter = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [systemLogs, setSystemLogs] = useState([
        "Initializing Aura Neural Link...",
        "Syncing with Global Hospital Database...",
        "Bio-metrics: STABLE",
        "AI Support: ONLINE"
    ]);
    const chatEndRef = useRef(null);

    // Fetch support messages
    const fetchChat = async () => {
        if (!user) return;
        try {
            // Using a generic 'order' type 0 for general support in this hub context
            const res = await fetch(`${API_BASE_URL}/api/support-messages/order/0`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) setMessages(data);
        } catch (err) {
            console.error("Chat fetch failed", err);
        }
    };

    useEffect(() => {
        fetchChat();
        const interval = setInterval(fetchChat, 5000);
        return () => clearInterval(interval);
    }, [user]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim() || !user) return;

        const msgObj = {
            order_id: 0, // Using 0 as a placeholder for General Command Center support
            message: inputText,
            sender_role: 'user'
        };

        try {
            const res = await fetch(`${API_BASE_URL}/api/support-messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(msgObj)
            });

            if (res.ok) {
                setInputText('');
                fetchChat();
                // Add a cute AI pseudo-response if it's the first message
                if (messages.length === 0) {
                    setTimeout(() => {
                        setSystemLogs(prev => [...prev, "Inbound query detected. Routing to AI specialist..."]);
                    }, 1000);
                }
            }
        } catch (err) {
            console.error("Send failed", err);
        }
    };

    const vitals = [
        { label: 'Heart Rate', value: '72', unit: 'BPM', icon: <Heart className="text-red-500" />, color: '#ef4444', animation: 'heartbeat 1.5s ease-in-out infinite' },
        { label: 'Oxygen Saturation', value: '98', unit: '%', icon: <Activity className="text-cyan-500" />, color: '#06b6d4', animation: 'none' },
        { label: 'Body Temp', value: '98.6', unit: '°F', icon: <Thermometer className="text-orange-500" />, color: '#f97316', animation: 'none' },
        { label: 'Hydration', value: 'Optimum', unit: '', icon: <Droplets className="text-blue-500" />, color: '#3b82f6', animation: 'none' }
    ];

    return (
        <div className="min-h-screen" style={{ background: '#020617', color: 'white', padding: '2rem' }}>
            {/* HUD Scanline Effect */}
            <div style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))',
                zIndex: 100, pointerEvents: 'none', backgroundSize: '100% 2px, 3px 100%'
            }}></div>

            <div className="max-w-7xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '4px', color: '#06b6d4' }}>AURA COMMAND CENTER <span style={{ color: 'white', opacity: 0.5 }}>v4.0</span></h1>
                        <p style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '5px' }}>GLOBAL MEDICAL RESPONSE NETWORK // ENCRYPTED NODE</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{new Date().toLocaleTimeString()}</div>
                        <div style={{ fontSize: '0.7rem', color: '#22c55e' }}>● ALL SYSTEMS OPERATIONAL</div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                    {/* Main Monitoring Deck */}
                    <div>
                        {/* Vitals Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                            {vitals.map((v, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                                    style={{
                                        background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '20px',
                                        border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center'
                                    }}
                                >
                                    <div style={{ color: v.color, marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
                                        <div style={{ animation: v.animation }}>{v.icon}</div>
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{v.value}<span style={{ fontSize: '0.8rem', opacity: 0.5, marginLeft: '4px' }}>{v.unit}</span></div>
                                    <div style={{ fontSize: '0.7rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '1px' }}>{v.label}</div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Diagnostic Screen */}
                        <div className="glass-panel" style={{ padding: '2rem', height: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#06b6d4' }}>
                                <Terminal size={18} /> <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>NEURAL DIAGNOSTIC LOGS</span>
                            </div>
                            <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', borderRadius: '15px', padding: '1.5rem', fontFamily: 'monospace', fontSize: '0.85rem', color: '#34d399', overflowY: 'auto' }}>
                                {systemLogs.map((log, i) => (
                                    <div key={i} style={{ marginBottom: '8px' }}>
                                        <span style={{ opacity: 0.4 }}>[{new Date().toLocaleTimeString()}]</span> {log}
                                    </div>
                                ))}
                                <motion.div animate={{ opacity: [0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>_</motion.div>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                            <button className="btn-primary" style={{ flex: 1, padding: '1.5rem', borderRadius: '20px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444' }}>
                                <Zap size={20} style={{ marginRight: '10px' }} /> TRIGGER SOS PROTOCOL
                            </button>
                            <button className="btn-primary" style={{ flex: 1, padding: '1.5rem', borderRadius: '20px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid #6366f1', color: '#6366f1' }}>
                                <Shield size={20} style={{ marginRight: '10px' }} /> ACTIVATE PRIVACY SHIELD
                            </button>
                        </div>
                    </div>

                    {/* Support Sidebar */}
                    <div className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid rgba(6, 182, 212, 0.2)' }}>
                        <div style={{ padding: '1.5rem', background: 'rgba(6, 182, 212, 0.1)', borderBottom: '1px solid rgba(6, 182, 212, 0.2)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <MessageSquare size={20} className="text-cyan-400" />
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>AI SUPPORT PIPELINE</span>
                        </div>

                        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {messages.length === 0 ? (
                                <div style={{ textAlign: 'center', opacity: 0.4, marginTop: '2rem' }}>
                                    <Zap size={40} style={{ marginBottom: '1rem' }} />
                                    <p style={{ fontSize: '0.8rem' }}>Awaiting user transmission...</p>
                                </div>
                            ) : (
                                messages.map((m, i) => (
                                    <div key={i} style={{
                                        alignSelf: m.sender_role === 'user' ? 'flex-end' : 'flex-start',
                                        maxWidth: '85%',
                                        background: m.sender_role === 'user' ? '#06b6d4' : 'rgba(255,255,255,0.05)',
                                        color: m.sender_role === 'user' ? 'black' : 'white',
                                        padding: '10px 14px',
                                        borderRadius: '15px',
                                        fontSize: '0.85rem',
                                        fontWeight: m.sender_role === 'user' ? 600 : 400
                                    }}>
                                        {m.message}
                                    </div>
                                ))
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleSendMessage} style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Transmit medical query..."
                                style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '10px 15px', color: 'white', outline: 'none', fontSize: '0.85rem' }}
                            />
                            <button type="submit" style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#06b6d4', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                <Send size={18} color="black" />
                            </button>
                        </form>
                    </div>
                </div>

                <div style={{ marginTop: '3rem', fontSize: '0.7rem', opacity: 0.3, textAlign: 'center', letterSpacing: '2px' }}>
                    AURASYS // SECURE TERMINAL // UNAUTHORIZED ACCESS PROHIBITED
                </div>
            </div>

            <style>{`
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    14% { transform: scale(1.3); }
                    28% { transform: scale(1); }
                    42% { transform: scale(1.3); }
                    70% { transform: scale(1); }
                }
                .heart-svg { animation: heartbeat 1.5s ease-in-out infinite; }
            `}</style>
        </div>
    );
};

export default CommandCenter;
