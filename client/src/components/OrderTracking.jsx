import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../apiConfig';

const OrderTracking = ({ order: initialOrder, onBack }) => {
    const [order, setOrder] = useState(initialOrder);
    const [location, setLocation] = useState({
        lat: Number(initialOrder.delivery_person_lat) || 23.0225,
        lng: Number(initialOrder.delivery_person_lng) || 72.5714
    });
    useEffect(() => {
        // Poll for updates regardless of status so transitions (pending -> confirmed -> out) are caught
        const interval = setInterval(() => {
            fetch(`${API_BASE_URL}/api/orders`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            })
                .then(res => res.json())
                .then(orders => {
                    if (Array.isArray(orders)) {
                        const latestOrder = orders.find(o => o.id === initialOrder.id);
                        if (latestOrder) {
                            setOrder(latestOrder); // Update status and other details
                            if (latestOrder.delivery_person_lat) {
                                setLocation({
                                    lat: Number(latestOrder.delivery_person_lat),
                                    lng: Number(latestOrder.delivery_person_lng)
                                });
                            }
                        }
                    }
                })
                .catch(err => console.error("Polling error:", err));
        }, 3000); // Poll every 3 seconds for faster feedback

        return () => clearInterval(interval);
    }, [initialOrder.id]);


    if (!order) return <div style={{ color: 'white', textAlign: 'center', padding: '2rem' }}>Order details not found.</div>;

    return (
        <div className="glass-panel" style={{
            padding: '2rem',
            animation: 'trackingFadeIn 0.5s ease',
            color: '#cbd5e1',
            background: '#ffffff',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <button onClick={onBack} style={{ background: 'rgba(0,0,0,0.05)', border: 'none', color: 'black', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}>
                    ← Back
                </button>
                <h2 style={{ margin: 0, color: 'black' }}>Track Order #{order.id}</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                {/* Simulated Map Container */}
                <div style={{
                    height: '450px',
                    background: '#1e293b',
                    borderRadius: '24px',
                    position: 'relative',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)'
                }}>
                    {/* Grid Pattern */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}></div>

                    {/* Path Lines */}
                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                        <path d="M 50 400 L 200 300 L 400 350 L 550 150 L 650 100" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="4" fill="none" strokeDasharray="10 5" />
                        <circle cx="650" cy="100" r="10" fill="#ef4444" /> {/* Destination */}
                    </svg>

                    {/* Moving Delivery Marker */}
                    <div style={{
                        position: 'absolute',
                        left: `${(location.lat * 1000) % 500 + 50}px`,
                        top: `${(location.lng * 1000) % 300 + 100}px`,
                        transition: 'all 3s linear', // Smoother transition matching poll time
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                    }}>
                        <div style={{
                            background: '#3b82f6',
                            padding: '10px',
                            borderRadius: '50%',
                            boxShadow: '0 0 20px #3b82f6',
                            zIndex: 2,
                            animation: 'trackingPulse 2s infinite',
                            fontSize: '20px'
                        }}>
                            🛵
                        </div>
                        <div style={{ background: 'white', color: 'black', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', marginTop: '5px' }}>
                            Delivery Partner
                        </div>
                    </div>

                    <div style={{ position: 'absolute', right: '30px', top: '30px', background: 'rgba(0,0,0,0.7)', padding: '10px 20px', borderRadius: '12px', color: '#60a5fa', fontWeight: 'bold', border: '1px solid #3b82f6', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%', animation: 'trackingPulse 1s infinite' }}></span>
                            LIVE TRACKING
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#cbd5e1', fontFamily: 'monospace' }}>
                            Lat: {Number(location.lat).toFixed(4)}<br />
                            Lng: {Number(location.lng).toFixed(4)}
                        </div>
                    </div>
                </div>

                {/* Status Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {(order.status || '').toLowerCase() !== 'cancelled' && (
                        <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid rgba(59, 130, 246, 0.3)', background: 'rgba(59, 130, 246, 0.1)' }}>
                            <div style={{ color: '#475569', fontSize: '0.8rem', marginBottom: '0.5rem' }}>Estimated Delivery</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#60a5fa' }}>
                                {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Scheduling...'}
                            </div>
                            <div style={{ color: '#475569' }}>{order.delivery_time || 'Assigning time slot'}</div>
                        </div>
                    )}

                    <div style={{ padding: '0 1rem' }}>
                        <h4 style={{ marginBottom: '1.5rem', color: 'black' }}>Order Progress</h4>

                        {/* Show Cancelled State */}
                        {(order.status || '').toLowerCase() === 'cancelled' ? (
                            <div style={{
                                textAlign: 'center',
                                padding: '2rem',
                                background: 'rgba(239, 68, 68, 0.1)',
                                borderRadius: '16px',
                                border: '1px solid rgba(239, 68, 68, 0.3)'
                            }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '0.5rem' }}>
                                    Order Cancelled
                                </div>
                                <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                                    This order has been cancelled. For any queries, contact <a href="mailto:support@aurahealth.com" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 'bold' }}>support@aurahealth.com</a>
                                </div>
                            </div>
                        ) : (
                            <div style={{ position: 'relative' }}>
                                {[
                                    { status: 'pending', label: 'Order Placed', desc: 'We have received your order', color: '#f59e0b' },
                                    { status: 'confirmed', label: 'Confirmed', desc: 'Pharmacist is preparing your order', color: '#3b82f6' },
                                    { status: 'shipped', label: 'Shipped', desc: 'Your order has been shipped', color: '#8b5cf6' },
                                    { status: 'out for delivery', label: 'On the Way', desc: 'Our partner is bringing your meds', color: '#f97316' },
                                    { status: 'delivered', label: 'Delivered', desc: 'Order completed', color: '#10b981' }
                                ].map((step, i, arr) => {
                                    const currentStatus = (order.status || 'pending').toLowerCase();
                                    const statusOrder = ['pending', 'confirmed', 'shipped', 'out for delivery', 'delivered'];
                                    const currentIndex = statusOrder.indexOf(currentStatus);
                                    const stepIndex = statusOrder.indexOf(step.status);
                                    const isCompleted = stepIndex < currentIndex;
                                    const isCurrent = currentStatus === step.status;

                                    return (
                                        <div key={i} style={{
                                            display: 'flex',
                                            gap: '1rem',
                                            marginBottom: '2rem',
                                            opacity: 1
                                        }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                <div style={{
                                                    width: '24px', height: '24px', borderRadius: '50%',
                                                    // Use step's own color when completed or current, grey for pending
                                                    background: isCompleted ? '#10b981' : (isCurrent ? step.color : '#d1d5db'),
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px',
                                                    color: 'white',
                                                    boxShadow: (isCompleted || isCurrent) ? `0 0 10px ${isCompleted ? 'rgba(16, 185, 129, 0.5)' : step.color + '80'}` : 'none'
                                                }}>
                                                    {isCompleted ? '✓' : (isCurrent ? '●' : '')}
                                                </div>
                                                {/* Vertical line: Green if completed, Step color if current, Grey if not */}
                                                {i < arr.length - 1 && <div style={{ width: '2px', flex: 1, background: isCompleted ? '#10b981' : (isCurrent ? step.color : '#e5e7eb'), margin: '4px 0' }}></div>}
                                            </div>
                                            <div>
                                                {/* Text color: Green for completed, Step color for current, Grey for pending */}
                                                <div style={{ fontWeight: 'bold', color: isCompleted ? '#059669' : (isCurrent ? step.color : '#9ca3af') }}>{step.label}</div>
                                                <div style={{ fontSize: '0.8rem', color: isCompleted ? '#10b981' : (isCurrent ? step.color : '#d1d5db') }}>{step.desc}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes trackingPulse {
                    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
                    70% { transform: scale(1.1); box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
                    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
                }
                @keyframes trackingFadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div >
    );
};

export default OrderTracking;
