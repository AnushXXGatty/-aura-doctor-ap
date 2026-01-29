import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useToast } from '../ToastContext';
import Navbar from '../components/Navbar';
import OrderTracking from '../components/OrderTracking';
import SuccessOverlay from '../components/SuccessOverlay';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const { showToast } = useToast();
    const [queueData, setQueueData] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [orders, setOrders] = useState([]);
    const [labBookings, setLabBookings] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [expandedItems, setExpandedItems] = useState({}); // Track which items are expanded
    const [expandedSections, setExpandedSections] = useState({ appointments: true, orders: true, labTests: true }); // Track which sections are expanded
    const navigate = useNavigate();

    // Booking Form
    const [bookDate, setBookDate] = useState('');
    const [selectedDocId, setSelectedDocId] = useState('');
    const [doctors, setDoctors] = useState([]);

    // Success Overlay State
    const [showOverlay, setShowOverlay] = useState(false);
    const [successData, setSuccessData] = useState({});
    const [overlayType, setOverlayType] = useState('Appointment');

    useEffect(() => {
        // Fetch Queue Data (Dynamic based on selected doctor)
        const fetchQueue = () => {
            const url = selectedDocId
                ? `${API_BASE_URL}/api/queue-status?doctor_id=${selectedDocId}`
                : `${API_BASE_URL}/api/queue-status`;

            fetch(url)
                .then(res => res.json())
                .then(data => {
                    // Normalize snake_case to camelCase for UI
                    setQueueData({
                        waitTime: data.wait_time,
                        peopleAhead: data.people_ahead,
                        totalPatients: data.total_patients,
                        suggestedTime: data.suggested_time
                    });
                })
                .catch(err => console.log("Backend offline, using mock"));
        };
        fetchQueue();
    }, [selectedDocId]);

    useEffect(() => {
        // Fetch Appointments
        fetch(`${API_BASE_URL}/api/appointments`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
            .then(res => res.json())
            .then(data => setAppointments(data))
            .catch(err => console.log("Backend offline"));

        // Fetch Doctors for Dropdown
        fetch(`${API_BASE_URL}/api/doctors`)
            .then(res => res.json())
            .then(data => setDoctors(data));

        // Fetch Orders
        fetch(`${API_BASE_URL}/api/orders`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
            .then(res => res.json())
            .then(data => setOrders(Array.isArray(data) ? data : []));

        // Fetch Lab Bookings
        if (user?.id) {
            fetch(`${API_BASE_URL}/api/lab-bookings/${user.id}`)
                .then(res => res.json())
                .then(data => setLabBookings(Array.isArray(data) ? data : []))
                .catch(err => console.log("Error fetching lab bookings"));
        }
    }, [user]);

    const handleBook = async () => {
        if (!selectedDocId || !bookDate) {
            showToast("Please select a doctor and date.", "error");
            return;
        }

        const numericDocId = parseInt(selectedDocId);
        const normalizeDate = (d) => d ? (d.includes('T') ? d.split('T')[0] : d) : '';

        const isDuplicate = appointments.some(app =>
            app.doctor_id === numericDocId &&
            normalizeDate(app.date) === bookDate &&
            app.status !== 'cancelled'
        );

        if (isDuplicate) {
            showToast("You already have an appointment with this doctor on this date.", "error");
            return;
        }

        const doc = doctors.find(d => d.id === parseInt(selectedDocId));

        const res = await fetch(`${API_BASE_URL}/api/appointments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                doctor_id: doc.id,
                doctor_name: doc.name,
                date: bookDate,
                type: "consultation"
            })
        });

        if (res.ok) {
            const data = await res.json();
            // Show Success Overlay instead of alert
            setSuccessData({
                id: data.id,
                doctor_name: doc.name,
                date: bookDate,
                time: data.time
            });
            setOverlayType('Appointment');
            setShowOverlay(true);

            // Refresh appointments
            setAppointments(prev => [...prev, {
                id: data.id, doctor_name: doc.name, date: bookDate, time: data.time, status: 'confirmed'
            }]);

            // Clear items
            setSelectedDocId('');
            setBookDate('');
        } else {
            const errorText = await res.text();
            setSuccessData({ message: "Booking Failed", error: errorText });
            setOverlayType('Error');
            setShowOverlay(true);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/appointments/${id}/cancel`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            const data = await res.json().catch(() => null);

            if (res.ok) {
                showToast("Appointment cancelled successfully!", "success");
                setAppointments(appointments.map(app => app.id === id ? { ...app, status: 'cancelled' } : app));
            } else {
                showToast("Error: " + (data?.error || "Unknown server error"), "error");
            }
        } catch (err) {
            console.error("Cancel failed:", err);
            showToast("Failed to connect to server.", "error");
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this order?")) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (res.ok) {
                alert("Order cancelled successfully!");
                setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
            } else {
                const data = await res.json();
                alert("Error: " + (data.error || "Failed to cancel order"));
            }
        } catch (err) {
            console.error("Cancel order failed:", err);
            alert("Failed to connect to server.");
        }
    };

    return (
        <div className="min-h-screen" style={{
            padding: '2rem',
            background: 'radial-gradient(circle at top left, #0f2e2e 0%, #020617 100%)', // Consistency
            position: 'relative',
            color: 'white'
        }}>
            {/* Background Accent */}
            <div style={{
                position: 'fixed', top: '10%', right: '10%', width: '400px', height: '400px',
                background: 'var(--primary)', filter: 'blur(150px)', opacity: 0.15, borderRadius: '50%', pointerEvents: 'none'
            }}></div>

            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <button
                            onClick={() => navigate(-1)}
                            className="btn-outline"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '10px' }}
                        >
                            ← Back
                        </button>
                        <h2 className="text-gradient">Welcome, {user.name}</h2>
                    </div>
                    <button onClick={logout} className="btn-outline">Logout</button>
                </div>

                {/* AI QUEUE PREDICTOR */}
                <div className="glass-panel" style={{
                    padding: '2rem', marginBottom: '2rem',
                    border: '1px solid var(--accent-neon)',
                    background: 'rgba(15, 23, 42, 0.6)', // Darker glass
                    boxShadow: '0 0 30px rgba(234, 179, 8, 0.1)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ color: 'var(--accent-neon)', fontSize: '1.5rem', margin: 0 }}>
                            Live Queue Status 📊 <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>
                                {selectedDocId ? `(Dr. ${doctors.find(d => d.id === parseInt(selectedDocId))?.name || 'Selected'})` : '(Hospital Total)'}
                            </span>
                        </h3>
                        <select
                            value={selectedDocId}
                            onChange={(e) => setSelectedDocId(e.target.value)}
                            style={{
                                padding: '0.5rem', borderRadius: '8px', background: 'rgba(255,255,255,0.1)',
                                color: 'white', border: '1px solid rgba(255,255,255,0.2)', outline: 'none'
                            }}
                        >
                            <option value="" style={{ color: 'black' }}>🏥 Hospital Total</option>
                            {doctors.map(doc => (
                                <option key={doc.id} value={doc.id} style={{ color: 'black' }}>{doc.name}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '1rem' }}>
                        <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                            <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>People Ahead</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>{queueData?.peopleAhead !== undefined ? queueData.peopleAhead : '--'}</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                            <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>Live Wait Time</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>{queueData?.waitTime !== undefined ? queueData.waitTime : '--'} <span style={{ fontSize: '1rem' }}>mins</span></div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(194,146,38,0.1)', borderRadius: '12px', border: '1px solid var(--primary)' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Suggested Arrival</div>
                            <div style={{ fontSize: '1.2rem', color: 'white', fontWeight: 'bold' }}>{queueData?.suggestedTime || '--'}</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                            <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>Patients Count</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>{queueData?.totalPatients !== undefined ? queueData.totalPatients : '--'}</div>
                        </div>
                    </div>
                </div>

                {/* ORDER STATUS SECTION */}
                <div className="glass-panel" style={{
                    padding: '2rem', marginBottom: '2rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <h3 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        📋 My Order Status
                    </h3>

                    {/* Appointments Section */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div
                            onClick={() => setExpandedSections(prev => ({ ...prev, appointments: !prev.appointments }))}
                            style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px',
                                cursor: 'pointer', border: '1px solid rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            <span style={{ color: '#60a5fa', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                📅 Appointments ({appointments.length})
                            </span>
                            <span style={{ color: '#60a5fa', fontSize: '1.2rem' }}>{expandedSections.appointments ? '▼' : '▶'}</span>
                        </div>
                        {expandedSections.appointments && (
                            <div style={{ marginTop: '0.5rem', paddingLeft: '1rem' }}>
                                {appointments.length === 0 ? (
                                    <p style={{ color: '#94a3b8', padding: '1rem' }}>No appointments found</p>
                                ) : (
                                    appointments.sort((a, b) => new Date(b.date) - new Date(a.date)).map(app => (
                                        <div key={`app-${app.id}`} style={{ marginBottom: '0.5rem' }}>
                                            <div
                                                onClick={() => {
                                                    setExpandedItems(prev => ({ ...prev, [`app-${app.id}`]: !prev[`app-${app.id}`] }));
                                                    // Auto-select doctor for Queue View
                                                    if (app.doctor_id) setSelectedDocId(app.doctor_id.toString());
                                                }}
                                                style={{
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                    padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px',
                                                    cursor: 'pointer', border: '1px solid rgba(255,255,255,0.05)'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{app.date}</span>
                                                    <span style={{ color: 'white', fontWeight: '500' }}>{app.doctor_name}</span>
                                                    <span style={{
                                                        padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 'bold',
                                                        background: app.status === 'confirmed' ? 'rgba(74, 222, 128, 0.2)' : (app.status === 'cancelled' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 146, 60, 0.2)'),
                                                        color: app.status === 'confirmed' ? '#4ade80' : (app.status === 'cancelled' ? '#ef4444' : '#fb923c')
                                                    }}>
                                                        {(app.status || 'pending').toUpperCase()}
                                                    </span>
                                                </div>
                                                <span style={{ color: '#cbd5e1' }}>{expandedItems[`app-${app.id}`] ? '▲' : '▼'}</span>
                                            </div>
                                            {expandedItems[`app-${app.id}`] && (
                                                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0 0 8px 8px', marginTop: '-4px', borderTop: 'none' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
                                                        <div><span style={{ color: '#94a3b8' }}>Doctor:</span> <span style={{ color: 'white' }}>{app.doctor_name}</span></div>
                                                        {app.status !== 'cancelled' && (
                                                            <div><span style={{ color: '#94a3b8' }}>Time:</span> <span style={{ color: 'white' }}>{app.time || 'To be assigned'}</span></div>
                                                        )}
                                                        <div><span style={{ color: '#94a3b8' }}>Date:</span> <span style={{ color: 'white' }}>{app.date}</span></div>
                                                        <div><span style={{ color: '#94a3b8' }}>Type:</span> <span style={{ color: 'white' }}>{app.type || 'Consultation'}</span></div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Pharmacy Orders Section */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div
                            onClick={() => setExpandedSections(prev => ({ ...prev, orders: !prev.orders }))}
                            style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px',
                                cursor: 'pointer', border: '1px solid rgba(16, 185, 129, 0.3)'
                            }}
                        >
                            <span style={{ color: '#10b981', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💊 Pharmacy Orders ({orders.length})
                            </span>
                            <span style={{ color: '#10b981', fontSize: '1.2rem' }}>{expandedSections.orders ? '▼' : '▶'}</span>
                        </div>
                        {expandedSections.orders && (
                            <div style={{ marginTop: '0.5rem', paddingLeft: '1rem' }}>
                                {orders.length === 0 ? (
                                    <p style={{ color: '#94a3b8', padding: '1rem' }}>No orders found</p>
                                ) : (
                                    orders.sort((a, b) => new Date(b.date) - new Date(a.date)).map(order => (
                                        <div key={`order-${order.id}`} style={{ marginBottom: '0.5rem' }}>
                                            <div
                                                onClick={() => setExpandedItems(prev => ({ ...prev, [`order-${order.id}`]: !prev[`order-${order.id}`] }))}
                                                style={{
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                    padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px',
                                                    cursor: 'pointer', border: '1px solid rgba(255,255,255,0.05)'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{order.date ? new Date(order.date).toLocaleDateString() : 'N/A'}</span>
                                                    <span style={{ color: 'white', fontWeight: '500' }}>Order #{order.id}</span>
                                                    <span style={{ color: 'var(--accent-neon)', fontWeight: '600' }}>₹{order.total_amount}</span>
                                                    <span style={{
                                                        padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 'bold',
                                                        background: order.status === 'delivered' ? 'rgba(74, 222, 128, 0.2)' : (order.status === 'cancelled' ? 'rgba(239, 68, 68, 0.2)' : (order.status === 'out for delivery' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(148, 163, 184, 0.2)')),
                                                        color: order.status === 'delivered' ? '#4ade80' : (order.status === 'cancelled' ? '#ef4444' : (order.status === 'out for delivery' ? '#60a5fa' : '#94a3b8'))
                                                    }}>
                                                        {(order.status || 'pending').toUpperCase()}
                                                    </span>
                                                </div>
                                                <span style={{ color: '#cbd5e1' }}>{expandedItems[`order-${order.id}`] ? '▲' : '▼'}</span>
                                            </div>
                                            {expandedItems[`order-${order.id}`] && (
                                                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0 0 8px 8px', marginTop: '-4px' }}>
                                                    <div style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                                                        <span style={{ color: '#94a3b8' }}>Address:</span> <span style={{ color: 'white' }}>{order.address || 'N/A'}</span>
                                                    </div>
                                                    {order.status !== 'cancelled' && order.delivery_date && (
                                                        <div style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                                                            <span style={{ color: '#94a3b8' }}>Delivery:</span> <span style={{ color: '#60a5fa' }}>{new Date(order.delivery_date).toLocaleDateString()} {order.delivery_time || ''}</span>
                                                        </div>
                                                    )}
                                                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Items:</div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                        {(typeof order.items === 'string' ? JSON.parse(order.items) : order.items || []).map((item, idx) => (
                                                            <span key={idx} style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', color: '#cbd5e1' }}>
                                                                {item.name} x{item.qty}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Lab Tests Section */}
                    <div>
                        <div
                            onClick={() => setExpandedSections(prev => ({ ...prev, labTests: !prev.labTests }))}
                            style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px',
                                cursor: 'pointer', border: '1px solid rgba(139, 92, 246, 0.3)'
                            }}
                        >
                            <span style={{ color: '#a78bfa', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                🧪 Lab Tests ({labBookings.length})
                            </span>
                            <span style={{ color: '#a78bfa', fontSize: '1.2rem' }}>{expandedSections.labTests ? '▼' : '▶'}</span>
                        </div>
                        {expandedSections.labTests && (
                            <div style={{ marginTop: '0.5rem', paddingLeft: '1rem' }}>
                                {labBookings.length === 0 ? (
                                    <p style={{ color: '#94a3b8', padding: '1rem' }}>No lab tests found</p>
                                ) : (
                                    labBookings.sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date)).map(booking => (
                                        <div key={`lab-${booking.id}`} style={{ marginBottom: '0.5rem' }}>
                                            <div
                                                onClick={() => setExpandedItems(prev => ({ ...prev, [`lab-${booking.id}`]: !prev[`lab-${booking.id}`] }))}
                                                style={{
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                    padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px',
                                                    cursor: 'pointer', border: '1px solid rgba(255,255,255,0.05)'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{new Date(booking.booking_date).toLocaleDateString()}</span>
                                                    <span style={{ color: 'white', fontWeight: '500' }}>{booking.test_name}</span>
                                                    <span style={{ color: 'var(--accent-neon)', fontWeight: '600' }}>₹{booking.price}</span>
                                                    <span style={{
                                                        padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 'bold',
                                                        background: booking.tracking_status === 'Report Generated' ? 'rgba(74, 222, 128, 0.2)' : (booking.tracking_status === 'Cancelled' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(139, 92, 246, 0.2)'),
                                                        color: booking.tracking_status === 'Report Generated' ? '#4ade80' : (booking.tracking_status === 'Cancelled' ? '#ef4444' : '#a78bfa')
                                                    }}>
                                                        {booking.tracking_status}
                                                    </span>
                                                </div>
                                                <span style={{ color: '#cbd5e1' }}>{expandedItems[`lab-${booking.id}`] ? '▲' : '▼'}</span>
                                            </div>
                                            {expandedItems[`lab-${booking.id}`] && (
                                                <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0 0 8px 8px', marginTop: '-4px' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
                                                        <div><span style={{ color: '#94a3b8' }}>Test:</span> <span style={{ color: 'white' }}>{booking.test_name}</span></div>
                                                        <div><span style={{ color: '#94a3b8' }}>Category:</span> <span style={{ color: 'white' }}>{booking.category || 'N/A'}</span></div>
                                                        {booking.tracking_status !== 'Cancelled' && (
                                                            <>
                                                                <div><span style={{ color: '#94a3b8' }}>Time Slot:</span> <span style={{ color: 'white' }}>{booking.time_slot}</span></div>
                                                                <div><span style={{ color: '#94a3b8' }}>Phlebotomist:</span> <span style={{ color: 'white' }}>{booking.phlebotomist_name}</span></div>
                                                            </>
                                                        )}
                                                        <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#94a3b8' }}>Address:</span> <span style={{ color: 'white' }}>{booking.address}</span></div>
                                                    </div>
                                                    {booking.tracking_status === 'Report Generated' && booking.report_url && (
                                                        <a
                                                            href={booking.report_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                display: 'inline-block', marginTop: '0.75rem',
                                                                padding: '6px 12px', background: 'rgba(59, 130, 246, 0.2)',
                                                                color: '#60a5fa', borderRadius: '8px', textDecoration: 'none',
                                                                fontSize: '0.85rem', fontWeight: '600'
                                                            }}
                                                        >
                                                            📄 View Report
                                                        </a>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                    {/* APPOINTMENTS */}
                    <div className="glass-panel" style={{ padding: '2rem', background: 'rgba(30, 41, 59, 0.6)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3>My Appointments</h3>
                            <button onClick={() => navigate('/appointments')} className="btn-primary" style={{ padding: '5px 15px', fontSize: '0.8rem' }}>New</button>
                        </div>
                        {appointments.length === 0 ? <p style={{ color: '#666', marginTop: '1rem' }}>No upcoming appointments</p> : (
                            <ul style={{ marginTop: '1rem', listStyle: 'none' }}>
                                {appointments.map(app => (
                                    <li key={app.id} style={{
                                        padding: '15px',
                                        marginBottom: '10px',
                                        background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '12px',
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        border: '1px solid rgba(255,255,255,0.05)'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: '600', color: 'white' }}>{app.doctor_name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{app.date} at {app.time}</div>
                                            <div style={{ color: app.status === 'confirmed' ? '#4ade80' : (app.status === 'cancelled' ? '#ef4444' : '#fb923c'), fontSize: '0.8rem', fontWeight: 'bold' }}>{app.status.toUpperCase()}</div>
                                        </div>
                                        {(app.status === 'pending' || app.status === 'confirmed') && (
                                            <button
                                                onClick={() => handleCancel(app.id)}
                                                style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid #ef4444', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem' }}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div style={{ marginTop: '2.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3>Medicine Orders</h3>
                                <button onClick={() => navigate('/browse-store')} className="btn-outline" style={{ padding: '5px 15px', fontSize: '0.8rem' }}>View History</button>
                            </div>

                            {orders.length === 0 ? <p style={{ color: '#666' }}>No active orders</p> : (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {orders.slice(0, 3).map(order => (
                                        <li key={order.id} style={{
                                            padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', marginBottom: '10px',
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)'
                                        }}>
                                            <div>
                                                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Order #{order.id}</div>
                                                <div style={{
                                                    fontSize: '0.75rem', fontWeight: 'bold', marginTop: '4px',
                                                    color: order.status === 'out for delivery' ? '#60a5fa' : (order.status === 'delivered' ? '#4ade80' : (order.status === 'cancelled' ? '#ef4444' : '#888'))
                                                }}>
                                                    {order.status.toUpperCase()}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleCancelOrder(order.id)}
                                                        style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 10px', fontSize: '0.7rem', borderRadius: '8px' }}
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                                    <button
                                                        onClick={() => setSelectedOrder(order)}
                                                        className="btn-primary"
                                                        style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '8px' }}
                                                    >
                                                        {order.status === 'out for delivery' ? 'Track Live 🛵' : 'View'}
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* TRACKING MODAL/OVERLAY */}
                    {selectedOrder && (
                        <div style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(2, 6, 23, 0.95)', zIndex: 2000, padding: '2rem',
                            overflowY: 'auto', backdropFilter: 'blur(10px)'
                        }}>
                            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                                <OrderTracking order={selectedOrder} onBack={() => setSelectedOrder(null)} />
                            </div>
                        </div>
                    )}

                    {/* BOOK NEW */}
                    <div className="glass-panel" style={{ padding: '2rem', background: 'rgba(30, 41, 59, 0.6)' }}>
                        <h3 style={{ color: 'white', marginBottom: '1.5rem' }}>Book Appointment</h3>
                        <div style={{ background: 'rgba(194, 146, 38, 0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--primary)' }}>
                            <p style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>
                                💡 Tip: Use the <b>Doctors</b> page for specialist booking. Use this form for quick general checkups.
                            </p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
                            <div>
                                <label style={{ color: '#cbd5e1', marginBottom: '0.5rem', display: 'block' }}>Select Doctor</label>
                                <select
                                    value={selectedDocId}
                                    onChange={e => setSelectedDocId(e.target.value)}
                                    style={{
                                        padding: '12px', borderRadius: '12px', width: '100%',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.1)'
                                    }}
                                >
                                    <option value="" style={{ color: 'black' }}>-- Choose Specialist --</option>
                                    {doctors.map(d => (
                                        <option key={d.id} value={d.id} style={{ color: 'black' }}>{d.name} ({d.specialist})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ color: '#cbd5e1', marginBottom: '0.5rem', display: 'block' }}>Select Date</label>
                                <input type="date"
                                    value={bookDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={e => setBookDate(e.target.value)}
                                    style={{
                                        padding: '12px', borderRadius: '12px', width: '100%',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.1)'
                                    }} />
                            </div>

                            <div style={{ padding: '10px', background: 'rgba(79, 70, 229, 0.1)', borderRadius: '8px', fontSize: '0.85rem', color: '#cbd5e1', border: '1px dashed #6366f1' }}>
                                ℹ️ Time slot will be automatically assigned.
                            </div>

                            <button onClick={handleBook} className="btn-primary" style={{ marginTop: '1rem', width: '100%', padding: '1rem' }}>Get Appointment</button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Success Overlay */}
            <SuccessOverlay
                isOpen={showOverlay}
                onClose={() => setShowOverlay(false)}
                type={overlayType}
                details={successData}
            />
        </div>
    );
};

export default Dashboard;
