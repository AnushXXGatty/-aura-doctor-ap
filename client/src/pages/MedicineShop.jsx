import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import OrderTracking from '../components/OrderTracking';
import Navbar from '../components/Navbar';
import MyOrders from './MyOrders';
import { API_BASE_URL } from '../apiConfig';
import SuccessOverlay from '../components/SuccessOverlay'; // Added SuccessOverlay

const MedicineShop = () => {
    const navigate = useNavigate();
    const [view, setView] = useState('store'); // 'chat', 'store', 'ayurvedic', 'cart', 'my-orders'
    const [medicines, setMedicines] = useState([]);
    const [ayurvedicMedicines, setAyurvedicMedicines] = useState([]);
    // Helper function to get user-specific cart key
    const getCartKey = () => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                return `aura_cart_user_${user.id}`;
            } catch (e) {
                return 'aura_cart_guest';
            }
        }
        return 'aura_cart_guest';
    };

    // Cart State with user-specific localStorage persistence
    const [cart, setCart] = useState(() => {
        const cartKey = getCartKey();
        const savedCart = localStorage.getItem(cartKey);
        return savedCart ? JSON.parse(savedCart) : [];
    });
    const [quantities, setQuantities] = useState({});
    const [toast, setToast] = useState({ visible: false, message: '' });
    const [hearts, setHearts] = useState([]); // State for flying hearts animation

    // Search State for stores
    const [storeSearch, setStoreSearch] = useState('');
    const [ayurvedicSearch, setAyurvedicSearch] = useState('');

    // Chat State
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [handsFree, setHandsFree] = useState(false);
    const [language, setLanguage] = useState('en'); // 'en' or 'kn'
    const commonSuggestions = [
        "Dolo 650", "ಜ್ವರ (Fever)", "ತಲೆನೋವು (Headache)", "ಹೊಟ್ಟೆ ನೋವು (Stomach Pain)", "Eno", "Moov", "Cough", "Ashwagandha"
    ];
    const chatEndRef = useRef(null);
    const recognitionRef = useRef(null);
    const retryCountRef = useRef(0);
    const chatContainerRef = useRef(null);
    const [showAuthModal, setShowAuthModal] = useState(false);


    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        if (view === 'chat') {
            scrollToBottom();
        }
    }, [chatHistory, view]);


    useEffect(() => {
        fetch(`${API_BASE_URL}/api/medicines`)
            .then(res => res.json())
            .then(data => setMedicines(data));

        // Fetch Ayurvedic Medicines
        fetch(`${API_BASE_URL}/api/ayurvedic-medicines`)
            .then(res => res.json())
            .then(data => setAyurvedicMedicines(data));
    }, []);

    // Listen for user changes (login/logout) to reload cart
    useEffect(() => {
        const handleUserChange = (event) => {
            const cartKey = getCartKey();
            if (event.detail.user) {
                // User logged in - load their cart
                const savedCart = localStorage.getItem(cartKey);
                setCart(savedCart ? JSON.parse(savedCart) : []);
            } else {
                // User logged out - clear cart state (guest cart is empty)
                setCart([]);
            }
        };

        window.addEventListener('userChanged', handleUserChange);
        return () => window.removeEventListener('userChanged', handleUserChange);
    }, []);

    // Persist cart to user-specific localStorage key
    useEffect(() => {
        const cartKey = getCartKey();
        localStorage.setItem(cartKey, JSON.stringify(cart));
    }, [cart]);

    // 24-hour auto-cleanup for unselected items
    useEffect(() => {
        const cleanup = () => {
            const now = Date.now();
            const dayInMs = 24 * 60 * 60 * 1000;
            setCart(prev => {
                const filtered = prev.filter(item => {
                    // If selected, keep it. If not selected, check if it's older than 24h.
                    if (item.selected) return true;
                    if (!item.addedAt) return true; // Legacy items
                    return (now - item.addedAt) < dayInMs;
                });
                if (filtered.length !== prev.length) return filtered;
                return prev;
            });
        };

        cleanup(); // Run on mount
        const interval = setInterval(cleanup, 60 * 60 * 1000); // Check every hour
        return () => clearInterval(interval);
    }, []);

    // Stop speaking when navigating away from the page
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    // Stop speaking when switching views (e.g., going to checkout)
    useEffect(() => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
        setIsPaused(false);
    }, [view]);

    const showToast = (message) => {
        setToast({ visible: true, message });
        setTimeout(() => setToast({ visible: false, message: '' }), 3000);
    };

    const addToCart = (med, e, qty = 1) => {
        // Heart Animation Logic
        if (e && e.clientX) {
            const newHearts = Array.from({ length: 6 }).map((_, i) => ({
                id: Date.now() + i,
                x: e.clientX,
                y: e.clientY,
                angle: (Math.random() * 60 - 30) * (Math.PI / 180), // random slight angle
                delay: i * 100
            }));
            setHearts(prev => [...prev, ...newHearts]);
            setTimeout(() => {
                setHearts(prev => prev.filter(h => !newHearts.find(nh => nh.id === h.id)));
            }, 1000);
        }

        setCart(prev => {
            const existing = prev.find(item => item.id === med.id);
            if (existing) {
                return prev.map(item => item.id === med.id ? { ...item, qty: item.qty + qty, selected: true, addedAt: Date.now() } : item);
            }
            return [...prev, { ...med, qty: qty, selected: true, addedAt: Date.now() }];
        });
        showToast(`${med.name} added to cart! ❤️`);
    };

    // Voice Selection Logic
    const [voices, setVoices] = useState([]);

    useEffect(() => {
        const loadVoices = () => {
            const availablePreferences = window.speechSynthesis.getVoices();
            console.log("Loaded voices:", availablePreferences); // Debugging
            setVoices(availablePreferences);
        };

        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, []);

    const speakResponse = (text) => {
        if (!window.speechSynthesis) return;

        window.speechSynthesis.cancel();
        setIsSpeaking(true);
        setIsPaused(false);

        const utterance = new SpeechSynthesisUtterance(text);
        const isKannada = language === 'kn' || /[\u0C80-\u0CFF]/.test(text);

        if (isKannada) {
            utterance.lang = 'kn-IN';
            // Try to find a specific Kannada voice
            const kannadaVoice = voices.find(v =>
                v.lang.includes('kn') ||
                v.name.toLowerCase().includes('kannada')
            );

            // Fallback to Hindi if Kannada is missing (often works better for Indian scripts than English)
            const hindiVoice = voices.find(v => v.lang.includes('hi') || v.name.toLowerCase().includes('hindi'));

            if (kannadaVoice) {
                console.log("Using Kannada voice:", kannadaVoice.name);
                utterance.voice = kannadaVoice;
            } else if (hindiVoice) {
                console.log("Falling back to Hindi voice:", hindiVoice.name);
                utterance.voice = hindiVoice;
                // Force lang to match voice to prevent browser blocking
                utterance.lang = hindiVoice.lang;
            } else {
                console.warn("No specific Indian voice found.");
                showToast("⚠️ Kannada voice missing. Installing 'Google Indic Keyboard' may help.");
            }
            utterance.rate = 1.0;
            utterance.rate = 1.0;
        } else {
            utterance.lang = 'en-IN'; // Indian English preferred
            utterance.rate = 1.1;
        }

        utterance.onend = () => {
            setIsSpeaking(false);
            if (handsFree) {
                setTimeout(() => handleVoiceSearch(), 500);
            }
        };
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const stopSpeech = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
        }
    };

    const togglePause = () => {
        if (window.speechSynthesis.speaking) {
            if (isPaused) {
                window.speechSynthesis.resume();
                setIsPaused(false);
            } else {
                window.speechSynthesis.pause();
                setIsPaused(true);
            }
        }
    };



    const handleVoiceSearch = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            showToast("Speech recognition is not supported in this browser.");
            return;
        }

        // Abort previous instance if active
        if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch (e) { /* ignore */ }
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition; // Store in ref to prevent Garbage Collection

        // recognition.lang = navigator.language || 'en-US'; 
        recognition.lang = 'en-US'; // Force US English for maximum stability
        recognition.interimResults = false; // Disable interim for cleaner simulation
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            retryCountRef.current = 0; // Reset retry count
        };
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);

            // OFF-LINE SIMULATION (User Requested Fallback)
            if (event.error === 'network') {
                // Determine a random query to simulate
                const demoQueries = ["I have a fever", "Show me pain killers", "I need cough syrup", "Medicine for headache", "Ayurvedic products for immunity"];
                const randomQuery = demoQueries[Math.floor(Math.random() * demoQueries.length)];

                // Simulate listening delay then success
                setTimeout(() => {
                    setIsListening(false);
                    setChatInput(randomQuery);
                    handleChatSubmit(null, randomQuery);
                }, 1000);
                return; // Exit silently, no error toast
            }

            setIsListening(false);
            let msg = "Error with microphone.";
            if (event.error === 'not-allowed') {
                msg = "Microphone access denied. Check browser permissions.";
            } else if (event.error === 'no-speech') {
                msg = "No speech detected. Please try closer to the mic.";
            }

            if (event.error !== 'aborted') {
                showToast(msg);
                // Fallback: Focus input so user can type immediately
                setTimeout(() => document.querySelector('.chat-input')?.focus(), 100);
            }
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            // Show what is being spoken in real-time
            const currentText = finalTranscript || interimTranscript;
            if (currentText) {
                setChatInput(currentText);
            }

            // Only submit if we have a final result
            if (finalTranscript) {
                setTimeout(() => {
                    handleChatSubmit(null, finalTranscript);
                }, 600);
            }
        };

        try {
            recognition.start();
        } catch (err) {
            console.error("Recognition start failed", err);
        }
    };

    const handleChatSubmit = async (e, directText = null) => {
        if (e) e.preventDefault();
        const userMsg = directText || chatInput;
        if (!userMsg.trim()) return;

        // Immediately stop any current speech/pause state when user prompts
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
        }

        setChatInput(''); // Clear input
        setChatHistory(prev => [...prev, { type: 'user', text: userMsg }]);

        const user = JSON.parse(localStorage.getItem('user') || '{}');

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat/medicines`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg, userId: user.id, language: language }) // Send selected language
            });
            const data = await response.json();

            // Speak the bot response immediately to reduce perceived lag
            speakResponse(data.reply);

            setChatHistory(prev => [...prev, { type: 'bot', text: data.reply, advice: data.advice }]);

            if (data.medicines && data.medicines.length > 0) {
                setChatHistory(prev => [...prev, {
                    type: 'bot-products',
                    products: data.medicines
                }]);
            }

        } catch (err) {
            setChatHistory(prev => [...prev, { type: 'bot', text: "Sorry, I'm having trouble connecting to the server." }]);
        }
    };

    const [orderSuccess, setOrderSuccess] = useState({ visible: false, orderId: null, address: '' });

    const [isOrdering, setIsOrdering] = useState(false);

    const placeOrder = async (address) => {
        const token = localStorage.getItem('token');
        if (!token) {
            setShowAuthModal(true);
            return;
        }

        // Validate address is provided
        if (!address || address.trim() === '') {
            showToast("Please enter a delivery address before placing your order.");
            return;
        }

        const selectedItems = cart.filter(item => item.selected);
        if (selectedItems.length === 0) {
            showToast("Please select at least one item to order.");
            return;
        }

        const subtotal = selectedItems.reduce((acc, item) => acc + (Number(item.price) * item.qty), 0);
        const tax = subtotal * 0.05;
        const total = subtotal + tax;

        setIsOrdering(true); // Start loading

        try {
            const response = await fetch(`${API_BASE_URL}/api/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    items: selectedItems,
                    total_amount: total,
                    address: address
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to place order");
            }

            // Success!
            const orderId = data.orderId;
            setOrderSuccess({ visible: true, orderId: orderId, address: address });

            // Clear cart only after success
            setCart(prev => prev.filter(item => !item.selected));

            // Clear storage if remaining is empty
            const remaining = cart.filter(item => !item.selected);
            if (remaining.length === 0) {
                const cartKey = getCartKey();
                localStorage.removeItem(cartKey);
            }

        } catch (err) {
            console.error("Order Error:", err);
            showToast(`Order failed: ${err.message}`);
        } finally {
            setIsOrdering(false); // Stop loading
        }
    };

    return (
        <div className="min-h-screen" style={{
            padding: '2rem',
            background: 'radial-gradient(circle at top left, #0f2e2e 0%, #020617 100%)',
            position: 'relative'
        }}>
            {/* Background Accent */}
            <div className="no-print" style={{
                position: 'fixed', bottom: '10%', right: '-5%', width: '400px', height: '400px',
                background: 'var(--accent-neon)', filter: 'blur(120px)', opacity: 0.1, borderRadius: '50%', pointerEvents: 'none'
            }}></div>

            {/* Voice Pulse Animation Styles */}
            <style>
                {`
@keyframes pulse-ring {
    0% { transform: scale(0.8); opacity: 0.5; }
    50% { transform: scale(1.2); opacity: 0.3; }
    100% { transform: scale(0.8); opacity: 0.5; }
}
                    .listening-pulse {
    animation: pulse-ring 1.5s infinite ease-in-out;
    box-shadow: 0 0 20px rgba(74, 222, 128, 0.5);
}
                    .chat-input::placeholder {
    color: rgba(255, 255, 255, 0.7)!important;
    opacity: 1;
}
                    .toast-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--primary);
    color: white;
    padding: 1rem 2rem;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
    z-index: 1000;
    border: 1px solid var(--accent-neon);
    animation: slideIn 0.3s ease-out;
}
@keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
}
                    .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
    animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
}
                    .success-modal {
    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    border: 1px solid var(--accent-neon);
    padding: 3rem;
    border-radius: 24px;
    text-align: center;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 0 50px rgba(74, 222, 128, 0.2);
    animation: popUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes popUp {
                        from { transform: scale(0.8) translateY(20px); opacity: 0; }
                        to { transform: scale(1) translateY(0); opacity: 1; }
}
                    .flying-heart {
    position: fixed;
    font-size: 1.5rem;
    pointer-events: none;
    z-index: 2000;
    animation: heartFly 1s forwards cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
                    @keyframes heartFly {
                        0% { transform: translate(0, 0) scale(0); opacity: 1; }
                        20% { transform: translate(0, -20px) scale(1.2); opacity: 1; }
                        100% { transform: translate(var(--tx), -150px) scale(0.5); opacity: 0; }
                    }
`}
            </style>

            {/* Flying Hearts */}
            {hearts.map(heart => (
                <div
                    key={heart.id}
                    className="flying-heart"
                    style={{
                        left: heart.x,
                        top: heart.y,
                        '--tx': `${Math.sin(heart.angle) * 100}px`,
                        animationDelay: `${heart.delay}ms`
                    }}
                >
                    ❤️
                </div>
            ))}

            {/* Toast Notification */}
            {toast.visible && (
                <div className="toast-notification">
                    {toast.message}
                </div>
            )}

            <div style={{ maxWidth: '1200px', margin: '0 auto', marginTop: '4rem' }}>

                {/* Header Toggle */}
                <div className="no-print" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
                    <button
                        onClick={() => navigate(-1)}
                        className="btn-outline"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', marginRight: '1rem' }}
                    >
                        ← Back
                    </button>
                    <button
                        onClick={() => setView('chat')}
                        className={view === 'chat' ? 'btn-primary' : 'btn-outline'}
                    >
                        AI Pharmacist
                    </button>
                    <button
                        onClick={() => setView('store')}
                        className={view === 'store' ? 'btn-primary' : 'btn-outline'}
                    >
                        Browse Store
                    </button>
                    <button
                        onClick={() => setView('ayurvedic')}
                        className={view === 'ayurvedic' ? 'btn-primary' : 'btn-outline'}
                        style={view === 'ayurvedic' ? {} : { borderColor: '#22c55e', color: '#22c55e' }}
                    >
                        🌿 Ayurvedic Store
                    </button>
                    <button
                        onClick={() => setView('my-orders')}
                        className={view === 'my-orders' ? 'btn-primary' : 'btn-outline'}
                    >
                        Track Orders 🚚
                    </button>
                    <div style={{ marginLeft: 'auto', color: 'white', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span>🛒 Cart: {cart.length} items</span>
                        {cart.length > 0 && (
                            <button
                                onClick={() => {
                                    const token = localStorage.getItem('token');
                                    if (!token) {
                                        setShowAuthModal(true);
                                    } else {
                                        setView('cart');
                                    }
                                }}
                                className="btn-primary"
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                Checkout
                            </button>
                        )}
                    </div>
                </div>

                {view === 'chat' && (
                    <div className="glass-panel" style={{
                        display: 'flex', flexDirection: 'column', padding: '2rem', height: '75vh', maxWidth: '1000px', margin: '0 auto', overflow: 'hidden',
                        background: 'rgba(15, 23, 42, 0.6)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '24px',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
                    }}>

                        {/* Language Toggle */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '4px', borderRadius: '30px', display: 'flex', gap: '5px' }}>
                                <button
                                    onClick={() => setLanguage('en')}
                                    style={{
                                        border: 'none', padding: '5px 15px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold',
                                        background: language === 'en' ? 'var(--primary)' : 'transparent',
                                        color: language === 'en' ? 'white' : '#cbd5e1'
                                    }}
                                >English</button>
                                <button
                                    onClick={() => setLanguage('kn')}
                                    style={{
                                        border: 'none', padding: '5px 15px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold',
                                        background: language === 'kn' ? '#ef4444' : 'transparent', // Kannada Red
                                        color: language === 'kn' ? 'white' : '#cbd5e1'
                                    }}
                                >ಕನ್ನಡ</button>
                            </div>
                        </div>

                        {/* Chat History Panel */}
                        <div ref={chatContainerRef} style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem', scrollbarWidth: 'thin' }}>
                            {chatHistory.map((msg, idx) => (
                                <div key={idx} style={{
                                    marginBottom: '1.5rem',
                                    textAlign: msg.type === 'user' ? 'right' : 'left'
                                }}>
                                    {msg.text && (
                                        <div style={{
                                            display: 'inline-block',
                                            padding: '1.2rem',
                                            borderRadius: msg.type === 'user' ? '24px 24px 4px 24px' : '24px 24px 24px 4px',
                                            background: msg.type === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            maxWidth: '85%',
                                            color: 'white'
                                        }}>
                                            {msg.text}
                                            {msg.advice && (
                                                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--accent-neon)', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem', fontStyle: 'italic' }}>
                                                    ✨ Aura Tip: {msg.advice}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {msg.products && (
                                        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                                            {msg.products.map(med => (
                                                <div key={med.id} className="recommendation-card" style={{
                                                    minWidth: '200px',
                                                    padding: '1rem',
                                                    flexShrink: 0,
                                                    background: 'rgba(30, 41, 59, 0.7)',
                                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                                    borderRadius: '16px',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                                                }}>
                                                    <div style={{
                                                        height: '120px', width: '100%',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        padding: '10px',
                                                        background: '#fff',
                                                        borderRadius: '12px',
                                                        marginBottom: '0.75rem'
                                                    }}>
                                                        <img
                                                            src={med.image?.startsWith('http') ? med.image : med.image?.startsWith('/') ? med.image : `/${med.image}`}
                                                            onError={(e) => {
                                                                const container = e.target.closest('.recommendation-card');
                                                                if (container) container.style.display = 'none';
                                                            }}
                                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                            alt={med.name}
                                                        />
                                                    </div>

                                                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: 'white', fontWeight: '600' }}>{med.name}</h4>
                                                    <p style={{ color: 'var(--accent-neon)', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.75rem' }}>₹{med.price}</p>

                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', padding: '4px 8px' }}>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setQuantities(q => ({ ...q, [`chat - ${med.id} `]: Math.max(1, (q[`chat - ${med.id} `] || 1) - 1) })) }}
                                                            style={{ width: '24px', height: '24px', borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                                                        > - </button>
                                                        <span style={{ color: 'white', fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{quantities[`chat - ${med.id} `] || 1}</span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setQuantities(q => ({ ...q, [`chat - ${med.id} `]: (q[`chat - ${med.id} `] || 1) + 1 })) }}
                                                            style={{ width: '24px', height: '24px', borderRadius: '50%', border: 'none', background: 'var(--accent-neon)', color: '#0f172a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                                                        > + </button>
                                                    </div>

                                                    <button onClick={(e) => addToCart(med, e, quantities[`chat - ${med.id} `] || 1)} className="btn-primary" style={{ fontSize: '0.85rem', width: '100%', padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px' }}>
                                                        Add to Cart ❤️
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>


                        {/* Suggestions */}
                        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '5px', scrollbarWidth: 'none' }}>
                            {commonSuggestions.map(sug => (
                                <button
                                    key={sug}
                                    onClick={() => { setChatInput(sug); setTimeout(() => handleChatSubmit({ preventDefault: () => { } }), 0); }}
                                    style={{
                                        padding: '6px 14px', borderRadius: '20px', background: 'rgba(255,255,255,0.1)',
                                        border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: '0.8rem', whiteSpace: 'nowrap', cursor: 'pointer'
                                    }}
                                >
                                    {sug}
                                </button>
                            ))}
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '50px', border: '1px solid var(--glass-border)' }}>
                            <button
                                type="button"
                                onClick={handleVoiceSearch}
                                className={isListening ? "listening-pulse" : ""}
                                style={{
                                    background: isListening ? 'var(--accent-neon)' : 'transparent',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '40px',
                                    height: '40px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: 'white',
                                    transition: '0.3s'
                                }}
                            >
                                🎤
                            </button>

                            <input
                                type="text"
                                className="chat-input"
                                style={{ flex: 1, padding: '0.75rem', border: 'none', background: 'transparent', color: 'white', outline: 'none' }}
                                placeholder={isListening ? "Listening..." : isSpeaking ? "Aura is speaking..." : "Ask Aura anything..."}
                                value={chatInput}
                                onChange={e => setChatInput(e.target.value)}
                            />

                            <button type="submit" className="btn-primary" style={{ padding: '0.6rem 1.2rem', borderRadius: '50px' }}>Send</button>
                        </form>

                        {/* Subtle Hands-free toggle */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.75rem', gap: '1.5rem' }}>
                            <button
                                onClick={() => setHandsFree(!handsFree)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: handsFree ? 'var(--accent-neon)' : 'white',
                                    fontSize: '0.7rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                }}
                            >
                                {handsFree ? '🔊 Hands-free ON' : '🔈 Play voice responses'}
                            </button>

                            {isSpeaking && (
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <button
                                        onClick={togglePause}
                                        style={{
                                            background: 'rgba(255, 255, 255, 0.1)',
                                            border: '1px solid var(--accent-neon)',
                                            color: 'var(--accent-neon)',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.7rem',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                        }}
                                    >
                                        {isPaused ? '▶ Resume' : '⏸ Pause'}
                                    </button>
                                    <button
                                        onClick={stopSpeech}
                                        style={{
                                            background: 'rgba(239, 68, 68, 0.2)',
                                            border: '1px solid #ef4444',
                                            color: '#ef4444',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.7rem',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                        }}
                                    >
                                        ⏹ Stop
                                    </button>
                                </div>
                            )}

                        </div>

                    </div>
                )}

                {view === 'store' && (
                    <div>
                        {/* Search Bar for Browse Store */}
                        <div style={{
                            marginBottom: '2rem',
                            display: 'flex',
                            justifyContent: 'center'
                        }}>
                            <div style={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: '500px'
                            }}>
                                <input
                                    type="text"
                                    placeholder="🔍 Search medicines by name, symptom..."
                                    value={storeSearch}
                                    onChange={(e) => setStoreSearch(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem 1.5rem',
                                        paddingLeft: '1rem',
                                        fontSize: '1rem',
                                        borderRadius: '50px',
                                        border: '1px solid rgba(99, 102, 241, 0.3)',
                                        background: 'rgba(15, 23, 42, 0.8)',
                                        color: 'white',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = 'var(--primary)';
                                        e.target.style.boxShadow = '0 0 20px var(--primary-glow)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                                        e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
                                    }}
                                />
                                {storeSearch && (
                                    <button
                                        onClick={() => setStoreSearch('')}
                                        style={{
                                            position: 'absolute',
                                            right: '15px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#1e293b',
                                            cursor: 'pointer',
                                            fontSize: '1.2rem'
                                        }}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '2rem' }}>
                            {medicines
                                .filter(med => {
                                    if (!storeSearch) return true;
                                    const search = storeSearch.toLowerCase();
                                    return med.name.toLowerCase().includes(search) ||
                                        (med.description && med.description.toLowerCase().includes(search)) ||
                                        (med.symptoms && med.symptoms.toLowerCase().includes(search));
                                })
                                .map(med => (
                                    <div key={med.id} className="glass-panel feature-card" style={{
                                        padding: '1.5rem',
                                        textAlign: 'center',
                                        transition: 'all 0.3s ease',
                                        background: 'rgba(30, 41, 59, 0.7)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: '100%'
                                    }}>
                                        <div style={{ flex: '1' }}>
                                            <div style={{ height: '200px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '15px' }}>
                                                <img src={med.image?.startsWith('http') ? med.image : med.image?.startsWith('/') ? med.image : `/${med.image}`} onError={(e) => {
                                                    const card = e.target.closest('.feature-card');
                                                    if (card) card.style.display = 'none';
                                                }} alt={med.name} style={{ width: '180px', height: '180px', objectFit: 'contain' }} />
                                            </div>
                                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'white', minHeight: '3.3rem' }}>{med.name}</h3>
                                            <p style={{ color: '#cbd5e1', fontSize: '0.8rem', height: '40px', overflow: 'hidden', marginBottom: '1rem' }}>{med.description}</p>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent-neon)' }}>₹{med.price}</span>

                                                {/* Quantity Selector for Store */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px' }}>
                                                    <button
                                                        onClick={() => setQuantities(q => ({ ...q, [med.id]: Math.max(1, (q[med.id] || 1) - 1) }))}
                                                        style={{ width: '24px', height: '24px', borderRadius: '6px', border: 'none', background: 'white', color: 'black', cursor: 'pointer', fontWeight: 'bold' }}
                                                    > - </button>
                                                    <span style={{ fontWeight: '600', color: 'white', minWidth: '20px' }}>{quantities[med.id] || 1}</span>
                                                    <button
                                                        onClick={() => setQuantities(q => ({ ...q, [med.id]: (q[med.id] || 1) + 1 }))}
                                                        style={{ width: '24px', height: '24px', borderRadius: '6px', border: 'none', background: 'white', color: 'black', cursor: 'pointer', fontWeight: 'bold' }}
                                                    > + </button>
                                                </div>
                                            </div>

                                            <button
                                                onClick={(e) => addToCart(med, e, quantities[med.id] || 1)}
                                                className="btn-primary"
                                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                Add to Cart <span className="heart-icon">❤️</span>
                                            </button>

                                            {med.precautions && (
                                                <div style={{
                                                    marginTop: '0.5rem',
                                                    padding: '0.5rem',
                                                    background: 'rgba(239, 68, 68, 0.05)',
                                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                                    borderRadius: '10px',
                                                    fontSize: '0.7rem',
                                                    color: '#fca5a5',
                                                    textAlign: 'left',
                                                    minHeight: '40px'
                                                }}>
                                                    🛡️ <strong>Safety:</strong> {med.precautions}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                {/* Ayurvedic Store View */}
                {view === 'ayurvedic' && (
                    <div>
                        {/* Ayurvedic Store Header */}
                        <div style={{
                            textAlign: 'center',
                            marginBottom: '2rem',
                            padding: '2rem',
                            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
                            borderRadius: '20px',
                            border: '1px solid rgba(34, 197, 94, 0.2)'
                        }}>
                            <h2 style={{ fontSize: '2rem', color: '#22c55e', marginBottom: '0.5rem' }}>
                                🌿 Patanjali Ayurvedic Store
                            </h2>
                            <p style={{ color: '#1e293b', fontSize: '1rem' }}>
                                Ancient wisdom, modern wellness. 100% natural ayurvedic products.
                            </p>
                        </div>

                        {/* Search Bar for Ayurvedic Store */}
                        <div style={{
                            marginBottom: '2rem',
                            display: 'flex',
                            justifyContent: 'center'
                        }}>
                            <div style={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: '500px'
                            }}>
                                <input
                                    type="text"
                                    placeholder="🔍 Search ayurvedic products..."
                                    value={ayurvedicSearch}
                                    onChange={(e) => setAyurvedicSearch(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem 1.5rem',
                                        paddingLeft: '1rem',
                                        fontSize: '1rem',
                                        borderRadius: '50px',
                                        border: '1px solid rgba(34, 197, 94, 0.3)',
                                        background: 'rgba(15, 23, 42, 0.8)',
                                        color: 'white',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#22c55e';
                                        e.target.style.boxShadow = '0 0 20px rgba(34, 197, 94, 0.3)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                                        e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
                                    }}
                                />
                                {ayurvedicSearch && (
                                    <button
                                        onClick={() => setAyurvedicSearch('')}
                                        style={{
                                            position: 'absolute',
                                            right: '15px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#1e293b',
                                            cursor: 'pointer',
                                            fontSize: '1.2rem'
                                        }}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
                            {ayurvedicMedicines
                                .filter(med => {
                                    if (!ayurvedicSearch) return true;
                                    const search = ayurvedicSearch.toLowerCase();
                                    return med.name.toLowerCase().includes(search) ||
                                        (med.description && med.description.toLowerCase().includes(search)) ||
                                        (med.category && med.category.toLowerCase().includes(search)) ||
                                        (med.benefits && med.benefits.toLowerCase().includes(search));
                                })
                                .map(med => (
                                    <div key={`ayur-${med.id}`} className="glass-panel feature-card" style={{
                                        padding: '1rem',
                                        textAlign: 'center',
                                        transition: 'all 0.3s ease',
                                        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(20, 30, 45, 0.9) 100%)',
                                        border: '1px solid rgba(34, 197, 94, 0.2)',
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: '100%'
                                    }}>
                                        {/* Category Badge */}
                                        <div style={{
                                            position: 'absolute',
                                            top: '12px',
                                            right: '12px',
                                            background: 'rgba(34, 197, 94, 0.2)',
                                            color: '#4ade80',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            fontSize: '0.7rem',
                                            fontWeight: '600'
                                        }}>
                                            {med.category}
                                        </div>

                                        <div style={{ flex: '1' }}>
                                            {/* Product Image */}
                                            <div style={{
                                                height: '180px',
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginBottom: '1rem',
                                                background: 'rgba(255,255,255,0.03)',
                                                borderRadius: '12px',
                                                padding: '10px'
                                            }}>
                                                <img
                                                    src={med.image?.startsWith('http') ? med.image : med.image?.startsWith('/') ? med.image : `/${med.image}`}
                                                    alt={med.name}
                                                    style={{ width: '150px', height: '150px', objectFit: 'contain' }}
                                                    onError={(e) => {
                                                        const card = e.target.closest('.feature-card');
                                                        if (card) card.style.display = 'none';
                                                    }}
                                                />
                                            </div>

                                            <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'white', minHeight: '3rem' }}>{med.name}</h3>
                                            <p style={{ color: '#cbd5e1', fontSize: '0.8rem', height: '36px', overflow: 'hidden', marginBottom: '0.75rem' }}>
                                                {med.description}
                                            </p>

                                            {/* Benefits Tag */}
                                            {med.benefits && (
                                                <div style={{
                                                    background: 'rgba(34, 197, 94, 0.1)',
                                                    border: '1px solid rgba(34, 197, 94, 0.2)',
                                                    borderRadius: '8px',
                                                    padding: '0.5rem',
                                                    marginBottom: '1rem',
                                                    fontSize: '0.75rem',
                                                    color: '#86efac',
                                                    textAlign: 'left',
                                                    minHeight: '2.5rem'
                                                }}>
                                                    ✨ {med.benefits}
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#4ade80' }}>₹{med.price}</span>

                                                {/* Quantity Selector */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px' }}>
                                                    <button
                                                        onClick={() => setQuantities(q => ({ ...q, [`ayur-${med.id}`]: Math.max(1, (q[`ayur-${med.id}`] || 1) - 1) }))}
                                                        style={{ width: '24px', height: '24px', borderRadius: '6px', border: 'none', background: '#22c55e', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}
                                                    > - </button>
                                                    <span style={{ fontWeight: '600', color: 'white', minWidth: '20px' }}>{quantities[`ayur-${med.id}`] || 1}</span>
                                                    <button
                                                        onClick={() => setQuantities(q => ({ ...q, [`ayur-${med.id}`]: (q[`ayur-${med.id}`] || 1) + 1 }))}
                                                        style={{ width: '24px', height: '24px', borderRadius: '6px', border: 'none', background: '#22c55e', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}
                                                    > + </button>
                                                </div>
                                            </div>

                                            <button
                                                onClick={(e) => addToCart({ ...med, source: 'ayurvedic' }, e, quantities[`ayur-${med.id}`] || 1)}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.75rem',
                                                    borderRadius: '8px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '8px',
                                                    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                                                    border: 'none',
                                                    color: 'white',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                                                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                            >
                                                Add to Cart <span className="heart-icon">❤️</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {ayurvedicMedicines.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '4rem', color: '#1e293b' }}>
                                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🌿</div>
                                <p>Loading Ayurvedic products...</p>
                            </div>
                        )}
                    </div>
                )}

                {view === 'cart' && (
                    <CartComponent cart={cart} setCart={setCart} placeOrder={placeOrder} isOrdering={isOrdering} />
                )}

                {view === 'my-orders' && (
                    <MyOrders onBack={() => setView('store')} />
                )}

                <SuccessOverlay
                    isOpen={orderSuccess.visible}
                    onClose={() => { setOrderSuccess({ visible: false, orderId: null, address: '' }); setView('my-orders'); }}
                    type="Order"
                    details={{ id: orderSuccess.orderId, address: orderSuccess.address }}
                />



                <AuthModal
                    isOpen={showAuthModal}
                    onClose={() => setShowAuthModal(false)}
                    title="Join Aura to Order"
                    message="Please sign in to your Aura account to complete your purchase and start your wellness journey!"
                />
            </div>
        </div >
    );
};

// Sub-component for professional Invoice style Cart
function CartComponent({ cart, setCart, placeOrder, isOrdering }) {
    const selectedItems = cart.filter(item => item.selected);
    const subtotal = selectedItems.reduce((acc, item) => acc + (Number(item.price) * item.qty), 0);
    const tax = subtotal * 0.05; // 5% GST
    const total = subtotal + tax;
    const [address, setAddress] = useState('');
    const [location, setLocation] = useState(null);
    const [fetchingLocation, setFetchingLocation] = useState(false);
    const invoiceNum = useRef(Math.floor(100000 + Math.random() * 900000));
    const currentDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    const toggleSelectItem = (id) => {
        setCart(prev => prev.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
    };

    const getLiveLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }
        setFetchingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLocation({ lat: latitude, lng: longitude });
                setAddress(prev => prev + (prev ? "\n" : "") + `📍 Live Location: https://www.google.com/maps?q=${latitude},${longitude}`);
                setFetchingLocation(false);
            },
            (error) => {
                console.error("Location error:", error);
                alert("Unable to retrieve your location. Please check permissions.");
                setFetchingLocation(false);
            }
        );
    };

    if (cart.length === 0) {
        return (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
                <h2 style={{ color: 'white' }}>Your cart is empty</h2>
                <p style={{ color: '#1e293b', marginBottom: '2rem' }}>Browse our store to find health essentials.</p>
            </div>
        );
    }

    return (
        <div className="glass-panel printable-bill" style={{
            padding: '0',
            maxWidth: '900px',
            margin: '0 auto',
            overflow: 'hidden',
            background: '#fff',
            color: '#1e293b',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
        }}>
            <style>
                {`
                @media print {
                    /* Hide everything except the bill */
                    body * { visibility: hidden !important; }
                    .printable-bill, .printable-bill * { visibility: visible !important; }
                    
                    /* Position the bill at the top left */
                    .printable-bill {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        border: 1px solid #eee !important;
                        background: white !important;
                    }

                    /* Specifically hide the 'no-print' parts */
                    .no-print, .no-print * { display: none !important; }
                    
                    /* Hide unselected items if any */
                    .unselected-item { display: none !important; }

                    /* Clean up browser headers/footers and prevent blank pages */
                    @page { 
                        margin: 0.5cm;
                        size: auto;
                    }
                    
                    /* Remove all page breaks to prevent blank 2nd page */
                    * {
                        page-break-after: avoid !important;
                        page-break-before: avoid !important;
                        page-break-inside: avoid !important;
                    }
                    
                    html, body {
                        height: auto !important;
                        overflow: visible !important;
                    }
                }
                `}
            </style>
            {/* Invoice Header */}
            <div className="no-print" style={{ background: '#0f172a', color: 'white', padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.8rem', letterSpacing: '2px' }}>AURA HEALTH</h1>
                    <p style={{ margin: 0, opacity: 0.7, fontSize: '0.8rem' }}>Trusted Digital Pharmacy</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>INVOICE</h2>
                    <p style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem' }}>#{invoiceNum.current}</p>
                    <p style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem' }}>{currentDate}</p>
                </div>
            </div>

            <div style={{ padding: '2rem' }}>
                {/* Billing Details Container */}
                <div style={{ display: 'flex', gap: '2rem', marginBottom: '2.5rem' }}>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ color: '#475569', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.5rem', letterSpacing: '1px' }}>Billed From</h4>
                        <p style={{ fontWeight: 'bold', margin: '0 0 0.2rem 0' }}>Aura Health HQ</p>
                        <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>Bengaluru, Karnataka, 560001</p>
                        <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>Contact: support@aurahealth.com</p>
                    </div>
                </div>

                {/* Items Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2.5rem' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            <th className="no-print" style={{ textAlign: 'left', padding: '1rem 0', width: '40px' }}>Select</th>
                            <th style={{ textAlign: 'left', padding: '1rem 0' }}>Description</th>
                            <th style={{ textAlign: 'center', padding: '1rem 0' }}>Qty</th>
                            <th style={{ textAlign: 'right', padding: '1rem 0' }}>Price</th>
                            <th style={{ textAlign: 'right', padding: '1rem 0' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cart.map(item => (
                            <tr key={item.id} className={!item.selected ? 'unselected-item' : ''} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.95rem' }}>
                                <td className="no-print" style={{ padding: '1.2rem 0' }}>
                                    <input
                                        type="checkbox"
                                        checked={item.selected}
                                        onChange={() => toggleSelectItem(item.id)}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                </td>
                                <td style={{ padding: '1.2rem 0', opacity: item.selected ? 1 : 0.4 }}>
                                    <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#475569' }}>Medical Grade Enhancement</div>
                                </td>
                                <td style={{ textAlign: 'center', opacity: item.selected ? 1 : 0.4 }}>{item.qty}</td>
                                <td style={{ textAlign: 'right', opacity: item.selected ? 1 : 0.4 }}>₹{Number(item.price).toFixed(2)}</td>
                                <td style={{ textAlign: 'right', fontWeight: 'bold', opacity: item.selected ? 1 : 0.4 }}>₹{(item.qty * Number(item.price)).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals Section */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ width: '300px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', color: '#475569' }}>
                            <span>Subtotal {selectedItems.length > 0 ? `(${selectedItems.length} items)` : '(No items selected)'}</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: '#475569' }}>
                            <span>Taxes (GST 5%)</span>
                            <span>₹{tax.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '2px solid #e2e8f0' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Total Amount</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#0f172a' }}>₹{total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Address Input Section */}
                <div className="no-print" style={{ marginTop: '2rem', borderTop: '1px dashed #cbd5e1', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h4 style={{ margin: 0, color: '#1e293b' }}>Delivery Location</h4>
                        <button
                            onClick={getLiveLocation}
                            disabled={fetchingLocation}
                            style={{
                                background: 'rgba(15, 23, 42, 0.05)',
                                border: '1px solid #0f172a',
                                padding: '0.5rem 1rem',
                                borderRadius: '8px',
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontWeight: 'bold'
                            }}
                        >
                            {fetchingLocation ? '⌛ Fetching...' : '📍 Use Current Location'}
                        </button>
                    </div>
                    <textarea
                        placeholder="Enter your full clinical delivery address..."
                        value={address} onChange={e => setAddress(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            background: '#f8fafc',
                            color: '#1e293b',
                            fontSize: '0.9rem',
                            minHeight: '100px',
                            resize: 'none',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />

                    <div className="no-print" style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                        <button
                            onClick={() => window.print()}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                border: '1px solid #0f172a',
                                background: 'transparent',
                                color: '#0f172a',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            🖨️ Print Invoice
                        </button>
                        <button
                            onClick={() => placeOrder(address)}
                            disabled={isOrdering}
                            style={{
                                flex: 2,
                                padding: '1rem',
                                borderRadius: '12px',
                                border: 'none',
                                background: isOrdering ? '#94a3b8' : '#0f172a',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                cursor: isOrdering ? 'not-allowed' : 'pointer',
                                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.3)',
                                transition: 'all 0.2s',
                                opacity: isOrdering ? 0.8 : 1
                            }}
                        >
                            {isOrdering ? '⏳ Processing Order...' : '🚀 Proceed to Dispatch'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Invoice Footer */}
            <div className="no-print" style={{ background: '#f8fafc', padding: '1.5rem', textAlign: 'center', borderTop: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem' }}>
                <p style={{ margin: 0 }}>This is a computer-generated invoice from AURA Health Platform.</p>
                <p style={{ margin: '0.3rem 0 0 0' }}>Thank you for choosing Aura for your wellness journey!</p>
            </div>


        </div>
    );
}

export default MedicineShop;
