import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, X, Loader2, ChevronDown } from 'lucide-react';

const VoiceAssistant = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [loading, setLoading] = useState(false);
    const [inputMsg, setInputMsg] = useState('');
    const [language, setLanguage] = useState('en'); // 'en', 'hi', 'kn'
    const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
    const messagesEndRef = useRef(null);

    // Initial Greeting
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([{ type: 'bot', text: 'Hello! I am Aura 3.5. Select your language and tell me your symptoms.' }]);
            speak('Hello! I am Aura 3.5. Select your language and tell me your symptoms.');
        }
    }, [isOpen]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Voice Synthesis Logic
    const speak = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel(); // Stop valid speech
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = window.speechSynthesis.getVoices();

            // Voice Preference Logic
            let preferredVoice = null;
            if (language === 'en') {
                preferredVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Google US English'));
            } else if (language === 'hi') {
                preferredVoice = voices.find(v => v.lang.includes('hi') && v.name.includes('Male')) || voices.find(v => v.lang.includes('hi'));
            } else if (language === 'kn') {
                preferredVoice = voices.find(v => v.lang.includes('kn') && v.name.includes('Female')) || voices.find(v => v.lang.includes('kn'));
            }

            if (preferredVoice) utterance.voice = preferredVoice;
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            window.speechSynthesis.speak(utterance);
        }
    };

    // Voice Recognition Logic
    const startListening = () => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;

            // Set recognition language based on dropdown
            if (language === 'hi') recognition.lang = 'hi-IN';
            else if (language === 'kn') recognition.lang = 'kn-IN';
            else recognition.lang = 'en-US';

            recognition.onstart = () => setIsListening(true);
            recognition.onend = () => setIsListening(false);

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInputMsg(transcript);
                handleSend(transcript);
            };

            recognition.start();
        } else {
            alert("Voice recognition not supported in this browser.");
        }
    };

    const handleSend = async (text = inputMsg) => {
        const msgToSend = text || inputMsg;
        if (!msgToSend.trim()) return;

        // 1. User Message
        const userMsg = { type: 'user', text: msgToSend };
        setMessages(prev => [...prev, userMsg]);
        setInputMsg('');
        setLoading(true);

        try {
            // 2. Call Backend
            const response = await fetch('http://localhost:3000/api/chat/medicines', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: msgToSend, language })
            });

            const data = await response.json();

            // 3. Bot Response
            const botMsg = { type: 'bot', text: data.reply, products: data.medicines };
            setMessages(prev => [...prev, botMsg]);

            // 4. Speak
            speak(data.reply);

        } catch (error) {
            setMessages(prev => [...prev, { type: 'bot', text: "I'm having trouble connecting to the server." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        // Main Container - Fixed Position
        <div style={{ position: 'fixed', bottom: 30, right: 30, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="glass-panel"
                        style={{
                            width: '380px',
                            maxHeight: 'min(700px, 80vh)', // Responsive Height
                            borderRadius: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            marginBottom: '1rem',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            padding: '16px',
                            background: 'rgba(255,255,255,0.03)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                            backdropFilter: 'blur(10px)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #00C6FB, #005BEA)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 0 15px rgba(0, 198, 251, 0.5)'
                                }}>
                                    <div style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%' }} className={loading ? 'animate-pulse' : ''} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', color: '#fff', fontSize: '1rem', letterSpacing: '0.5px' }}>AURA 3.5</div>
                                    <div style={{ fontSize: '0.7rem', color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff88' }} />
                                        Online
                                    </div>
                                </div>
                            </div>

                            {/* Premium Custom Language Dropdown */}
                            <div style={{ position: 'relative' }}>
                                <motion.button
                                    onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{
                                        background: 'rgba(0, 0, 0, 0.4)',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        borderRadius: '12px',
                                        padding: '8px 16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem',
                                        fontWeight: '600',
                                        backdropFilter: 'blur(10px)',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                                    }}
                                >
                                    {language === 'en' ? '🇺🇸 English' : language === 'hi' ? '🇮🇳 हिन्दी' : '🇮🇳 ಕನ್ನಡ'}
                                    <ChevronDown size={14} style={{ transition: 'transform 0.3s', transform: languageMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                                </motion.button>

                                <AnimatePresence>
                                    {languageMenuOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                            style={{
                                                position: 'absolute',
                                                top: '120%',
                                                right: 0,
                                                background: 'rgba(20, 30, 50, 0.95)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '12px',
                                                padding: '8px',
                                                zIndex: 100,
                                                minWidth: '140px',
                                                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                                                backdropFilter: 'blur(20px)'
                                            }}
                                        >
                                            {[
                                                { code: 'en', label: '🇺🇸 English' },
                                                { code: 'hi', label: '🇮🇳 हिन्दी' },
                                                { code: 'kn', label: '🇮🇳 ಕನ್ನಡ' }
                                            ].map((lang) => (
                                                <div
                                                    key={lang.code}
                                                    onClick={() => {
                                                        setLanguage(lang.code);
                                                        setLanguageMenuOpen(false);
                                                    }}
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '8px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.9rem',
                                                        color: '#fff',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        transition: 'all 0.2s',
                                                        background: language === lang.code ? 'rgba(0, 198, 251, 0.2)' : 'transparent',
                                                        border: language === lang.code ? '1px solid rgba(0, 198, 251, 0.3)' : '1px solid transparent'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (language !== lang.code) e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (language !== lang.code) e.currentTarget.style.background = 'transparent';
                                                    }}
                                                >
                                                    {lang.label}
                                                </div>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', padding: '4px' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            background: 'rgba(0,0,0,0.2)'
                        }}>
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.2 }}
                                    style={{
                                        alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start',
                                        maxWidth: '85%',
                                    }}
                                >
                                    <div style={{
                                        padding: '12px 18px',
                                        borderRadius: '18px',
                                        background: msg.type === 'user'
                                            ? 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)'
                                            : 'rgba(255,255,255,0.08)',
                                        color: '#fff',
                                        borderBottomRightRadius: msg.type === 'user' ? '4px' : '18px',
                                        borderTopLeftRadius: msg.type === 'bot' ? '4px' : '18px',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        fontSize: '0.9rem',
                                        lineHeight: '1.5'
                                    }}>
                                        {msg.text}
                                    </div>

                                    {/* Product Suggestions */}
                                    {msg.products && msg.products.length > 0 && (
                                        <div style={{
                                            marginTop: '12px',
                                            display: 'flex',
                                            gap: '10px',
                                            overflowX: 'auto',
                                            paddingBottom: '8px',
                                            scrollSnapType: 'x mandatory'
                                        }} className="hide-scrollbar">
                                            {msg.products.map((prod, pIdx) => (
                                                <motion.div
                                                    key={pIdx}
                                                    whileHover={{ scale: 1.05 }}
                                                    style={{
                                                        minWidth: '130px',
                                                        background: 'rgba(0,0,0,0.6)',
                                                        borderRadius: '12px',
                                                        padding: '10px',
                                                        border: '1px solid rgba(255,255,255,0.1)',
                                                        textAlign: 'center',
                                                        scrollSnapAlign: 'start',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <div style={{ width: '100%', height: '80px', borderRadius: '8px', overflow: 'hidden', marginBottom: '8px', background: '#1e293b' }}>
                                                        {prod.image && prod.image !== 'null' ? (
                                                            <img src={prod.image} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : (
                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>💊</div>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{prod.name}</div>
                                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', margin: '2px 0' }}>{prod.type}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 'bold' }}>₹{prod.price}</div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                            {loading && (
                                <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.08)', padding: '10px', borderRadius: '50%' }}>
                                    <Loader2 className="animate-spin" size={20} color="#fff" />
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div style={{
                            padding: '16px',
                            background: 'rgba(255,255,255,0.02)',
                            backdropFilter: 'blur(5px)',
                            borderTop: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex',
                            gap: '10px',
                            alignItems: 'center'
                        }}>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={startListening}
                                style={{
                                    width: '42px', height: '42px', borderRadius: '50%', border: 'none',
                                    background: isListening ? '#ef4444' : 'rgba(255,255,255,0.1)',
                                    color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'background 0.3s ease'
                                }}
                            >
                                <Mic size={20} className={isListening ? 'animate-pulse' : ''} />
                            </motion.button>

                            <input
                                type="text"
                                value={inputMsg}
                                onChange={(e) => setInputMsg(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder={language === 'hi' ? 'यहाँ टाइप करें...' : language === 'kn' ? 'ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...' : 'Type your symptoms...'}
                                style={{
                                    flex: 1,
                                    background: 'rgba(0,0,0,0.3)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '24px',
                                    padding: '12px 16px',
                                    color: '#fff',
                                    outline: 'none',
                                    fontSize: '0.95rem'
                                }}
                            />

                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleSend()}
                                disabled={!inputMsg.trim()}
                                style={{
                                    width: '42px', height: '42px', borderRadius: '50%', border: 'none',
                                    background: inputMsg.trim() ? '#00C6FB' : 'rgba(255,255,255,0.1)',
                                    color: '#fff',
                                    cursor: inputMsg.trim() ? 'pointer' : 'default',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    opacity: inputMsg.trim() ? 1 : 0.5,
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <Send size={18} />
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '64px', height: '64px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #00C6FB 0%, #005BEA 100%)',
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(0, 91, 234, 0.4)',
                    border: '2px solid rgba(255,255,255,0.2)'
                }}
            >
                {isOpen ? <X size={32} color="#fff" /> : (
                    <img src="https://cdn-icons-png.flaticon.com/512/4712/4712035.png" alt="AI" style={{ width: '32px', height: '32px', filter: 'brightness(0) invert(1)' }} />
                )}
            </motion.button>
        </div>
    );
};

export default VoiceAssistant;
