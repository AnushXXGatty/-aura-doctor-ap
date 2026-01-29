import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../apiConfig';
import { useNavigate } from 'react-router-dom';
import OrderTracking from '../components/OrderTracking';

const MyOrders = ({ onBack }) => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setIsAuthenticated(false);
            setLoading(false);
            return;
        }
        setIsAuthenticated(true);

        fetch(`${API_BASE_URL}/api/orders`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setOrders(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this order?")) return;

        try {
            console.log(`Attempting to cancel order ${orderId} at ${API_BASE_URL}/api/orders/${orderId}/cancel`);
            const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                alert("Order cancelled successfully!");
                // Refresh existing order status in state
                setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
            } else {
                const data = await res.json().catch(() => ({}));
                alert(`Error (${res.status}): ` + (data.error || "Failed to cancel order"));
            }
        } catch (err) {
            console.error("Cancel order failed:", err);
            alert(`Failed to connect to server at ${API_BASE_URL}. Error: ${err.message}`);
        }
    };


    if (selectedOrder) {
        return <OrderTracking order={selectedOrder} onBack={() => setSelectedOrder(null)} />;
    }

    // Guest View - Interactive page for unauthenticated users
    if (!isAuthenticated) {
        return (
            <div style={{ animation: 'ordersFadeIn 0.5s ease', color: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', margin: 0 }}>Track Your Orders</h2>
                    <button onClick={onBack} className="btn-outline">Back to Store</button>
                </div>

                <div className="glass-panel" style={{
                    padding: '3rem',
                    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 58, 95, 0.8) 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '24px',
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    {/* Background Glow */}
                    <div style={{
                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                        width: '400px', height: '400px', background: 'var(--primary)', filter: 'blur(180px)', opacity: 0.15, pointerEvents: 'none'
                    }}></div>

                    {/* Animated Delivery Icon */}
                    <div style={{
                        fontSize: '5rem', marginBottom: '1.5rem',
                        animation: 'deliveryBounce 2s ease-in-out infinite',
                        filter: 'drop-shadow(0 10px 30px rgba(59, 130, 246, 0.5))'
                    }}>
                        🚚
                    </div>

                    <h3 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 800 }}>
                        Real-Time Order Tracking
                    </h3>
                    <p style={{ color: '#cbd5e1', fontSize: '1.2rem', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem auto' }}>
                        Sign in to track your medicine deliveries in real-time, view order history, and get live updates on your shipments.
                    </p>

                    {/* Features Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '3rem',
                        position: 'relative',
                        zIndex: 1
                    }}>
                        {[
                            { icon: '📍', title: 'Live GPS Tracking', desc: 'Track your delivery partner in real-time' },
                            { icon: '⏱️', title: 'Accurate ETAs', desc: 'Know exactly when your order arrives' },
                            { icon: '📦', title: 'Order History', desc: 'View all your past and current orders' },
                            { icon: '🔔', title: 'Instant Notifications', desc: 'Get updates at every delivery stage' }
                        ].map((feature, i) => (
                            <div key={i} style={{
                                padding: '1.5rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                borderRadius: '16px',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                transition: 'all 0.3s ease',
                                cursor: 'default'
                            }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                                }}
                            >
                                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{feature.icon}</div>
                                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'white' }}>{feature.title}</h4>
                                <p style={{ fontSize: '0.9rem', color: '#cbd5e1', margin: 0 }}>{feature.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Simulated Tracking Preview */}
                    <div style={{
                        background: 'rgba(0, 0, 0, 0.3)',
                        borderRadius: '20px',
                        padding: '2rem',
                        marginBottom: '2.5rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                            backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                            backgroundSize: '30px 30px'
                        }}></div>

                        <h4 style={{ color: '#60a5fa', marginBottom: '1.5rem', fontWeight: 600 }}>
                            <span style={{ animation: 'pulse 1.5s infinite', display: 'inline-block', width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%', marginRight: '8px' }}></span>
                            Live Tracking Preview
                        </h4>

                        {/* Progress Bar */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>
                            {['Ordered', 'Confirmed', 'Shipped', 'Delivered'].map((step, i) => (
                                <div key={i} style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        background: i < 3 ? 'var(--primary)' : 'rgba(255,255,255,0.2)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 0.5rem auto', fontSize: '1rem',
                                        boxShadow: i < 3 ? '0 0 15px var(--primary-glow)' : 'none'
                                    }}>
                                        {i < 2 ? '✓' : (i === 2 ? '🛵' : '📍')}
                                    </div>
                                    <span style={{ fontSize: '0.8rem', color: i < 3 ? 'white' : '#64748b' }}>{step}</span>
                                </div>
                            ))}
                            {/* Connecting Line */}
                            <div style={{
                                position: 'absolute', top: '20px', left: '10%', right: '10%', height: '3px',
                                background: 'linear-gradient(90deg, var(--primary) 65%, rgba(255,255,255,0.2) 65%)',
                                zIndex: 0, borderRadius: '2px'
                            }}></div>
                        </div>

                        <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: '1rem' }}>
                            This is a preview. Sign in to track your real orders!
                        </p>
                    </div>

                    {/* CTA Buttons */}
                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => navigate('/auth')}
                            className="btn-primary"
                            style={{
                                padding: '1.25rem 3rem',
                                fontSize: '1.1rem',
                                borderRadius: '50px',
                                boxShadow: '0 0 30px var(--primary-glow)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            Sign In to Track Orders 🔐
                        </button>
                        <button
                            onClick={onBack}
                            className="btn-outline"
                            style={{
                                padding: '1.25rem 2.5rem',
                                fontSize: '1.1rem',
                                borderRadius: '50px'
                            }}
                        >
                            Browse & Order First 🛒
                        </button>
                    </div>

                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '2rem' }}>
                        New to Aura? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/auth')}>Create an account</span> and start your wellness journey today!
                    </p>
                </div>

                <style>{`
                    @keyframes deliveryBounce {
                        0%, 100% { transform: translateY(0) rotate(-5deg); }
                        25% { transform: translateY(-15px) rotate(0deg); }
                        50% { transform: translateY(0) rotate(5deg); }
                        75% { transform: translateY(-10px) rotate(0deg); }
                    }
                    @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.5; }
                    }
                    @keyframes ordersFadeIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div style={{ animation: 'ordersFadeIn 0.5s ease', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '2rem', margin: 0 }}>My Medicine Orders</h2>
                <button onClick={onBack} className="btn-outline">Back to Store</button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>Loading orders...</div>
            ) : orders.length === 0 ? (
                <div className="glass-panel" style={{
                    textAlign: 'center',
                    padding: '6rem 2rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '2px dashed rgba(255, 255, 255, 0.1)',
                    borderRadius: '24px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                        width: '300px', height: '300px', background: 'var(--primary)', filter: 'blur(150px)', opacity: 0.1, pointerEvents: 'none'
                    }}></div>

                    <div style={{
                        fontSize: '5rem', marginBottom: '1.5rem',
                        animation: 'float 3s ease-in-out infinite',
                        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))'
                    }}>
                        🛸
                    </div>
                    <h3 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>It's quiet in here...</h3>
                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem', marginBottom: '2rem' }}>
                        You haven't placed any orders yet. <br /> Start your wellness journey today!
                    </p>
                    <button
                        onClick={onBack}
                        className="btn-primary"
                        style={{
                            padding: '1rem 2.5rem',
                            fontSize: '1.1rem',
                            boxShadow: '0 0 20px var(--primary-glow)',
                            borderRadius: '50px'
                        }}
                    >
                        Browse Store 🛍️
                    </button>

                    <style>{`
                        @keyframes float {
                            0% { transform: translateY(0px); }
                            50% { transform: translateY(-20px); }
                            100% { transform: translateY(0px); }
                        }
                    `}</style>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {orders.map(order => (
                        <div key={order.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)', transition: 'transform 0.2s' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'white' }}>Order #{order.id || 'N/A'}</span>
                                    <span style={{
                                        padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold',
                                        background: order.status === 'delivered' ? '#dcfce7' : (order.status === 'out for delivery' ? '#e0f2fe' : (order.status === 'cancelled' ? '#fee2e2' : '#3d4451')),
                                        color: order.status === 'delivered' ? '#166534' : (order.status === 'out for delivery' ? '#0369a1' : (order.status === 'cancelled' ? '#991b1b' : '#ffffff'))
                                    }}>
                                        {(order.status || 'unknown').toUpperCase()}
                                    </span>
                                </div>
                                <div style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                                    Ordered on: {order.date ? new Date(order.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : 'Date N/A'} | Total: <span style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>₹{order.total_amount || 0}</span>
                                </div>
                                {order.delivery_date && (
                                    <div style={{ marginTop: '0.5rem', color: '#60a5fa', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        📅 Exp. Delivery: {new Date(order.delivery_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })} {order.delivery_time}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {order.status === 'pending' && (
                                    <button
                                        onClick={() => handleCancelOrder(order.id)}
                                        className="btn-outline"
                                        style={{ padding: '0.6rem 1.25rem', borderRadius: '12px', borderColor: '#ef4444', color: '#ef4444' }}
                                    >
                                        Cancel Order
                                    </button>
                                )}
                                <button
                                    onClick={() => setSelectedOrder(order)}
                                    className="btn-primary"
                                    style={{ padding: '0.6rem 1.25rem', borderRadius: '12px' }}
                                >
                                    {order.status === 'out for delivery' ? 'Track Live 🛵' : 'View Details'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                @keyframes ordersFadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default MyOrders;
