import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';
import { ArrowLeft, ShoppingCart, UserCheck, Activity, Brain, Heart, Bone, Droplet } from 'lucide-react';

const InteractiveAnatomy = () => {
    const navigate = useNavigate();
    const [selectedPart, setSelectedPart] = useState(null);
    const [recommendations, setRecommendations] = useState({ medicines: [], doctors: [] });
    const [loading, setLoading] = useState(false);
    const [hoveredPart, setHoveredPart] = useState(null);

    const partData = {
        "Head": { symptom: "headache fever migraine", title: "Neurological & Head", icon: Brain, color: "#8b5cf6" },
        "Chest": { symptom: "cough chest cold breathing heart", title: "Respiratory & Chest", icon: Heart, color: "#ef4444" },
        "Abdomen": { symptom: "stomach digestion acidity", title: "Digestive & Abdominal", icon: Droplet, color: "#f59e0b" },
        "Knees": { symptom: "knee pain joint sprain leg", title: "Musculoskeletal", icon: Bone, color: "#10b981" },
    };

    const handlePartClick = async (part) => {
        if (!partData[part]) return;
        setSelectedPart(part);
        setLoading(true);

        try {
            const medRes = await fetch(`${API_BASE_URL}/api/chat/medicines`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: partData[part].symptom })
            });
            const medData = await medRes.json();

            const docRes = await fetch(`${API_BASE_URL}/api/doctors`);
            const docData = await docRes.json();

            const specialistMap = {
                "Head": "Neurologist, Psychiatrist, Dentist, ENT Specialist",
                "Chest": "Pulmonologist, Cardiologist",
                "Abdomen": "Gastroenterologist, Dietitian",
                "Knees": "Orthopedic, Physical Therapist"
            };

            setRecommendations({
                medicines: medData.medicines || [],
                doctors: docData.filter(d => (specialistMap[part] || "General").includes(d.specialist)).slice(0, 6)
            });
        } catch (err) {
            console.error("Diagnosis Error:", err);
        } finally {
            setLoading(false);
        }
    };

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

    const addToCart = (med) => {
        const cartKey = getCartKey();
        const cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
        const existing = cart.find(item => item.id === med.id);
        const newCart = existing
            ? cart.map(item => item.id === med.id ? { ...item, qty: item.qty + 1 } : item)
            : [...cart, { ...med, qty: 1 }];
        localStorage.setItem(cartKey, JSON.stringify(newCart));
        alert(`${med.name} added to cart!`);
    };

    const BodyPartButton = ({ part, top, left, Icon, color }) => {
        const isActive = selectedPart === part;
        const isHovered = hoveredPart === part;

        return (
            <button
                onClick={() => handlePartClick(part)}
                onMouseEnter={() => setHoveredPart(part)}
                onMouseLeave={() => setHoveredPart(null)}
                style={{
                    position: 'absolute',
                    top,
                    left,
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: isActive ? color : (isHovered ? `${color}40` : 'rgba(255,255,255,0.1)'),
                    border: `3px solid ${isActive || isHovered ? color : 'rgba(255,255,255,0.2)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    transform: isActive || isHovered ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isActive || isHovered ? `0 0 30px ${color}80` : 'none',
                    zIndex: isActive || isHovered ? 10 : 1
                }}
            >
                <Icon size={32} color={isActive || isHovered ? 'white' : color} />
            </button>
        );
    };

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: 'white',
            display: 'flex',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{ position: 'absolute', top: '2rem', left: '2rem', zIndex: 30, pointerEvents: 'none' }}>
                <button onClick={() => navigate(-1)} style={{
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px',
                    background: 'rgba(255,255,255,0.1)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
                    color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                    pointerEvents: 'auto'
                }}>
                    <ArrowLeft size={18} /> Back
                </button>
                <div style={{ marginTop: '2rem', maxWidth: '300px' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '-1px', lineHeight: '1.1' }}>
                        INTERACTIVE ANATOMY
                    </h1>
                    <div style={{ height: '4px', width: '60px', background: '#10b981', borderRadius: '2px' }}></div>
                    <p style={{ marginTop: '1rem', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.4' }}>
                        <Activity size={16} style={{ display: 'inline', marginRight: '8px' }} />
                        Click on body parts for AI diagnosis
                    </p>
                </div>
            </div>

            {/* Body Diagram */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <div style={{ position: 'relative', width: '400px', height: '600px' }}>
                    {/* Human silhouette */}
                    <svg width="400" height="600" viewBox="0 0 400 600" style={{ position: 'absolute', top: 0, left: 0 }}>
                        <ellipse cx="200" cy="80" rx="50" ry="60" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <rect x="175" y="130" width="50" height="30" rx="5" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <ellipse cx="200" cy="220" rx="70" ry="90" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <ellipse cx="200" cy="360" rx="60" ry="70" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <rect x="120" y="180" width="20" height="120" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <rect x="260" y="180" width="20" height="120" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <rect x="170" y="420" width="25" height="150" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                        <rect x="205" y="420" width="25" height="150" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                    </svg>

                    {/* Interactive buttons */}
                    <BodyPartButton part="Head" top="30px" left="160px" Icon={Brain} color="#8b5cf6" />
                    <BodyPartButton part="Chest" top="180px" left="160px" Icon={Heart} color="#ef4444" />
                    <BodyPartButton part="Abdomen" top="310px" left="160px" Icon={Droplet} color="#f59e0b" />
                    <BodyPartButton part="Knees" top="450px" left="160px" Icon={Bone} color="#10b981" />
                </div>
            </div>

            {/* Results Panel */}
            <div style={{
                width: selectedPart ? '450px' : '0',
                height: '100vh',
                background: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                boxShadow: '-10px 0 40px rgba(0,0,0,0.5)',
                transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                overflow: 'hidden',
                position: 'relative',
                zIndex: 20,
                borderLeft: selectedPart ? `1px solid ${partData[selectedPart]?.color}40` : 'none'
            }}>
                {selectedPart && (
                    <div style={{ padding: '3rem 2rem', minWidth: '450px', height: '100%', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                                    {partData[selectedPart]?.title}
                                </h2>
                                <div style={{
                                    display: 'inline-block', padding: '4px 12px',
                                    background: `${partData[selectedPart]?.color}20`,
                                    borderRadius: '20px', fontSize: '11px',
                                    color: partData[selectedPart]?.color,
                                    fontWeight: '700', letterSpacing: '1px'
                                }}>
                                    AI DIAGNOSIS
                                </div>
                            </div>
                            <button onClick={() => setSelectedPart(null)} style={{
                                background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
                                width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px'
                            }}>✕</button>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', marginTop: '5rem' }}>
                                <div style={{
                                    width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.1)',
                                    borderTopColor: partData[selectedPart]?.color, borderRadius: '50%', margin: '0 auto',
                                    animation: 'spin 1s linear infinite'
                                }}></div>
                                <p style={{ marginTop: '2rem', color: '#cbd5e1', letterSpacing: '2px', fontSize: '13px' }}>
                                    ANALYZING SYMPTOMS...
                                </p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                                <section>
                                    <h3 style={{ fontSize: '0.85rem', color: partData[selectedPart]?.color, letterSpacing: '2px', marginBottom: '1.5rem', fontWeight: '700' }}>
                                        RECOMMENDED MEDICINES
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {recommendations.medicines.length > 0 ? recommendations.medicines.map(med => (
                                            <div key={med.id} style={{ padding: '1.2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                <div style={{ display: 'flex', gap: '1rem' }}>
                                                    <img src={med.image || 'https://cdn-icons-png.flaticon.com/512/883/883356.png'} style={{ width: '56px', height: '56px', objectFit: 'contain' }} alt="" />
                                                    <div style={{ flex: 1 }}>
                                                        <h4 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{med.name}</h4>
                                                        <p style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '12px' }}>{med.description}</p>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <span style={{ color: partData[selectedPart]?.color, fontWeight: 800, fontSize: '16px' }}>₹{med.price}</span>
                                                            <button onClick={() => addToCart(med)} style={{
                                                                padding: '6px 16px', fontSize: '12px', fontWeight: '700',
                                                                background: partData[selectedPart]?.color, color: 'white', border: 'none',
                                                                borderRadius: '8px', cursor: 'pointer'
                                                            }}>ADD TO CART</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <p style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '14px' }}>
                                                No specific medicines found. Please consult a doctor.
                                            </p>
                                        )}
                                    </div>
                                </section>

                                <section>
                                    <h3 style={{ fontSize: '0.85rem', color: partData[selectedPart]?.color, letterSpacing: '2px', marginBottom: '1.5rem', fontWeight: '700' }}>
                                        SPECIALIST DOCTORS
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {recommendations.doctors.length > 0 ? recommendations.doctors.map(doc => (
                                            <div key={doc.id} style={{ padding: '1.2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div>
                                                    <h4 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{doc.name}</h4>
                                                    <p style={{ fontSize: '12px', color: partData[selectedPart]?.color, fontWeight: '600' }}>{doc.specialist}</p>
                                                </div>
                                                <button onClick={() => navigate('/appointments')} style={{
                                                    padding: '6px 16px', fontSize: '12px', fontWeight: '700',
                                                    background: 'transparent', color: partData[selectedPart]?.color,
                                                    border: `2px solid ${partData[selectedPart]?.color}`, borderRadius: '8px', cursor: 'pointer'
                                                }}>BOOK</button>
                                            </div>
                                        )) : (
                                            <p style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '14px' }}>
                                                No specialists available for this area.
                                            </p>
                                        )}
                                    </div>
                                </section>

                                <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '16px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                                    <p style={{ fontSize: '12px', color: '#fca5a5', lineHeight: '1.6' }}>
                                        ⚠️ <strong>Disclaimer:</strong> This AI assessment is for informational purposes only.
                                        Please consult with a licensed healthcare professional for accurate diagnosis and treatment.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default InteractiveAnatomy;
