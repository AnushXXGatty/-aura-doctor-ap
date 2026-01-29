import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { AuthContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';

const Admin = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('appointments');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [labBookings, setLabBookings] = useState([]);
    const [selectedLabBooking, setSelectedLabBooking] = useState(null);
    const [supportMessages, setSupportMessages] = useState([]);
    const [replyText, setReplyText] = useState({});
    const [editData, setEditData] = useState({ status: '', delivery_date: '', delivery_time: '', report_url: '' });
    const fileInputRef = useRef(null);
    const [activeReplyGroup, setActiveReplyGroup] = useState(null);

    const fetchSupportMessages = () => {
        const token = localStorage.getItem('token');
        fetch(`${API_BASE_URL}/api/admin/support-messages`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setSupportMessages(Array.isArray(data) ? data : []))
            .catch(() => setSupportMessages([]));
    };


    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Fetch Support Messages
        fetchSupportMessages();
        const supportInterval = setInterval(fetchSupportMessages, 10000); // Refresh support queries every 10s

        // Fetch Appointments
        fetch(`${API_BASE_URL}/api/appointments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setAppointments(Array.isArray(data) ? data : []))
            .catch(() => setAppointments([]));

        // Fetch Orders
        fetch(`${API_BASE_URL}/api/orders`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setOrders(Array.isArray(data) ? data : []))
            .catch(() => setOrders([]));

        // Fetch Lab Bookings
        fetch(`${API_BASE_URL}/api/all-lab-bookings`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                return res.json();
            })
            .then(data => setLabBookings(Array.isArray(data) ? data : []))
            .catch(err => {
                console.error("Failed to fetch lab bookings:", err);
                setLabBookings([]);
            });

        return () => clearInterval(supportInterval);
    }, []);


    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleDeleteAppointment = async (id) => {
        if (!window.confirm("Delete this appointment?")) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_BASE_URL}/api/appointments/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setAppointments(appointments.filter(app => app.id !== id));
                alert('Appointment deleted successfully!');
            }
        } catch (error) {
            alert('Failed to delete appointment');
        }
    };

    const handleUpdateOrder = async () => {
        if (!selectedOrder) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_BASE_URL}/api/orders/${selectedOrder.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editData)
            });

            if (response.ok) {
                const updatedOrders = orders.map(order =>
                    order.id === selectedOrder.id ? { ...order, ...editData } : order
                );
                setOrders(updatedOrders);
                setSelectedOrder(null);
                alert('Order updated successfully!');
            }
        } catch (error) {
            alert('Failed to update order');
        }
    };

    const handleUpdateLabBooking = async () => {
        if (!selectedLabBooking) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_BASE_URL}/api/lab-bookings/${selectedLabBooking.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    tracking_status: editData.status,
                    report_url: editData.report_url
                })
            });

            if (response.ok) {
                const updatedBookings = labBookings.map(booking =>
                    booking.id === selectedLabBooking.id ? {
                        ...booking,
                        tracking_status: editData.status,
                        report_url: editData.report_url
                    } : booking
                );
                setLabBookings(updatedBookings);
                setSelectedLabBooking(null);
                alert('Booking updated successfully!');
            }
        } catch (error) {
            alert('Failed to update booking');
        }
    };

    // Delete Order
    const handleDeleteOrder = async (id) => {
        if (!window.confirm("Delete this order?")) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setOrders(orders.filter(order => order.id !== id));
                alert('Order deleted successfully!');
            }
        } catch (error) {
            alert('Failed to delete order');
        }
    };

    // Delete Lab Booking
    const handleDeleteLabBooking = async (id) => {
        if (!window.confirm("Delete this lab booking?")) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_BASE_URL}/api/lab-bookings/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setLabBookings(labBookings.filter(booking => booking.id !== id));
                alert('Lab booking deleted successfully!');
            }
        } catch (error) {
            alert('Failed to delete lab booking');
        }
    };
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file || !activeReplyGroup) return;

        const formData = new FormData();
        formData.append('file', file);

        fetch(`${API_BASE_URL}/api/upload`, {
            method: 'POST',
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.url) {
                    handleReplySupport(activeReplyGroup.userId, activeReplyGroup.orderId, activeReplyGroup.labId, data.url);
                }
            })
            .catch(err => console.error("Upload error:", err));
    };

    const handleReplySupport = (userId, orderId, labId, imageUrl = null) => {
        const text = replyText[`${userId}-${orderId}-${labId}`] || '';
        if (!text.trim() && !imageUrl) return;

        const token = localStorage.getItem('token');
        fetch(`${API_BASE_URL}/api/admin/support-messages/reply`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                user_id: userId,
                order_id: orderId,
                lab_booking_id: labId,
                message: text,
                image_url: imageUrl
            })
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setReplyText(prev => ({ ...prev, [`${userId}-${orderId}-${labId}`]: '' }));
                    fetchSupportMessages();
                }
            })
            .catch(err => console.error("Error replying to support:", err));
    };

    // Statistics
    const stats = useMemo(() => {
        const pharmacyRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
        const labRevenue = labBookings.reduce((sum, booking) => sum + parseFloat(booking.price || 0), 0);
        return {
            totalAppointments: appointments.length,
            totalOrders: orders.length,
            totalLabBookings: labBookings.length,
            pharmacyRevenue: pharmacyRevenue,
            labRevenue: labRevenue,
            totalRevenue: pharmacyRevenue + labRevenue,
            pendingOrders: orders.filter(o => o.status === 'pending').length
        };
    }, [appointments, orders, labBookings]);

    // Filtered data
    const filteredAppointments = useMemo(() => {
        return appointments.filter(app =>
            (app.patient_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (app.doctor_name || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [appointments, searchQuery]);

    const filteredOrders = useMemo(() => {
        return orders.filter(order =>
            (order.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (order.status || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [orders, searchQuery]);

    const filteredLabBookings = useMemo(() => {
        return labBookings.filter(booking =>
            (booking.patient_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (booking.test_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (booking.tracking_status || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [labBookings, searchQuery]);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%)' }}>
            {/* Sidebar */}
            <div style={{
                width: '280px',
                background: '#1e293b',
                borderRight: '1px solid #334155',
                padding: '2rem',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
            }}>
                <div style={{ marginBottom: '3rem' }}>
                    <h2 style={{ color: 'white', fontSize: '1.75rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                        🏥 AURA
                    </h2>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            marginTop: '1rem',
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px',
                            background: 'rgba(255,255,255,0.1)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                            width: '100%', transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    >
                        ← Back
                    </button>
                    <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.875rem' }}>Admin Dashboard</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button
                        onClick={() => setActiveTab('appointments')}
                        style={{
                            padding: '1rem 1.25rem',
                            background: activeTab === 'appointments' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                            color: 'white',
                            border: activeTab === 'appointments' ? '2px solid rgba(255, 255, 255, 0.4)' : '2px solid transparent',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            textAlign: 'left',
                            transition: 'all 0.3s ease',
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        📅 Appointments
                        <span style={{ marginLeft: '0.5rem', background: 'rgba(255, 255, 255, 0.3)', padding: '0.25rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {appointments.length}
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('orders')}
                        style={{
                            padding: '1rem 1.25rem',
                            background: activeTab === 'orders' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                            color: 'white',
                            border: activeTab === 'orders' ? '2px solid rgba(255, 255, 255, 0.4)' : '2px solid transparent',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            textAlign: 'left',
                            transition: 'all 0.3s ease',
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        💊 Pharmacy Orders
                        <span style={{ marginLeft: '0.5rem', background: 'rgba(255, 255, 255, 0.3)', padding: '0.25rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {orders.length}
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('lab-tests')}
                        style={{
                            padding: '1rem 1.25rem',
                            background: activeTab === 'lab-tests' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                            color: 'white',
                            border: activeTab === 'lab-tests' ? '2px solid rgba(255, 255, 255, 0.4)' : '2px solid transparent',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            textAlign: 'left',
                            transition: 'all 0.3s ease',
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        🧪 Lab Tests
                        <span style={{ marginLeft: '0.5rem', background: 'rgba(255, 255, 255, 0.3)', padding: '0.25rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {labBookings.length}
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('support')}
                        style={{
                            padding: '1rem 1.25rem',
                            background: activeTab === 'support' ? 'rgba(96, 165, 250, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                            color: 'white',
                            border: activeTab === 'support' ? '2px solid rgba(255, 255, 255, 0.4)' : '2px solid transparent',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            textAlign: 'left',
                            transition: 'all 0.3s ease',
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        💬 Support Desk
                        <span style={{ marginLeft: '0.5rem', background: 'rgba(255, 255, 255, 0.3)', padding: '0.25rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {supportMessages.length}
                        </span>
                    </button>

                </div>

                <button
                    onClick={handleLogout}
                    style={{
                        width: '100%',
                        padding: '1rem',
                        marginTop: '2rem',
                        background: 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease'
                    }}
                >
                    🚪 Logout
                </button>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{ color: '#cbd5e1', fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                        {activeTab === 'appointments' ? '📅 Appointments Management' : activeTab === 'orders' ? '💊 Pharmacy Orders' : activeTab === 'support' ? '💬 Support Desk' : '🧪 Lab Test Bookings'}
                    </h1>
                </div>

                {/* Statistics Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📅</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: '#cbd5e1' }}>{stats.totalAppointments}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Total Appointments</div>
                    </div>
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💊</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: '#cbd5e1' }}>{stats.totalOrders}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Total Orders</div>
                    </div>
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💰</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: '#059669' }}>₹{stats.totalRevenue.toFixed(2)}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Revenue</div>
                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8' }}>
                                <span>💊 Pharmacy:</span>
                                <span style={{ color: '#3b82f6', fontWeight: '600' }}>₹{stats.pharmacyRevenue.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                                <span>🧪 Lab Tests:</span>
                                <span style={{ color: '#10b981', fontWeight: '600' }}>₹{stats.labRevenue.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f59e0b' }}>{stats.pendingOrders}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Pending Orders</div>
                    </div>
                </div>

                {/* Search Bar */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <input
                        type="text"
                        placeholder={`🔍 Search ${activeTab}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ width: '100%', padding: '1rem 1.5rem', background: 'white', border: '2px solid #e2e8f0', borderRadius: '12px', color: '#cbd5e1', fontSize: '1rem', outline: 'none' }}
                    />
                </div>

                {/* Data Tables */}
                <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)' }}>
                    {activeTab === 'lab-tests' && (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>ID</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Patient</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Test</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Date & Time</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Status</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLabBookings.length > 0 ? filteredLabBookings.map((booking, index) => (
                                        <tr key={booking.id} style={{ borderTop: '1px solid #e2e8f0', background: index % 2 === 0 ? '#f8fafc' : 'white' }}>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1', fontWeight: '600' }}>#{booking.id}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{booking.patient_name}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>
                                                <div>{booking.test_name}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{booking.category}</div>
                                            </td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>
                                                <div>{new Date(booking.booking_date).toLocaleDateString()}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{booking.time_slot}</div>
                                            </td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <span style={{
                                                    padding: '0.5rem 1rem',
                                                    background: booking.tracking_status === 'Booking Confirmed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                                    color: booking.tracking_status === 'Booking Confirmed' ? '#10b981' : '#3b82f6',
                                                    borderRadius: '8px',
                                                    fontSize: '0.875rem',
                                                    fontWeight: '600',
                                                    border: '1px solid rgba(0,0,0,0.05)'
                                                }}>
                                                    {booking.tracking_status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button onClick={() => { setSelectedLabBooking(booking); setEditData({ status: booking.tracking_status, report_url: booking.report_url || '' }); }} style={{ padding: '0.5rem 1rem', background: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>✏️ Manage</button>
                                                    <button onClick={() => handleDeleteLabBooking(booking.id)} style={{ padding: '0.5rem 1rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>🗑️ Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No lab bookings found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'appointments' && (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>ID</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Patient</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Doctor</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Date</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Time</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Status</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAppointments.length > 0 ? filteredAppointments.map((app, index) => (
                                        <tr key={app.id} style={{ borderTop: '1px solid #e2e8f0', background: index % 2 === 0 ? '#f8fafc' : 'white' }}>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1', fontWeight: '600' }}>#{app.id}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{app.patient_name}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{app.doctor_name}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{app.date}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{app.time}</td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    background: app.status === 'confirmed' ? '#dcfce7' : (app.status === 'cancelled' ? '#fee2e2' : '#fef3c7'),
                                                    color: app.status === 'confirmed' ? '#166534' : (app.status === 'cancelled' ? '#991b1b' : '#92400e')
                                                }}>
                                                    {(app.status || 'Confirmed').toUpperCase()}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <button onClick={() => handleDeleteAppointment(app.id)} style={{ padding: '0.5rem 1rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>🗑️ Delete</button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No appointments found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>ID</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Customer</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Amount</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Status</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Address</th>
                                        <th style={{ padding: '1.25rem', textAlign: 'left', color: '#cbd5e1', fontWeight: '600' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.length > 0 ? filteredOrders.map((order, index) => (
                                        <tr key={order.id} style={{ borderTop: '1px solid #e2e8f0', background: index % 2 === 0 ? '#f8fafc' : 'white' }}>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1', fontWeight: '600' }}>#{order.id}</td>
                                            <td style={{ padding: '1.25rem', color: '#cbd5e1' }}>{order.user_name}</td>
                                            <td style={{ padding: '1.25rem', color: '#10b981', fontWeight: '700' }}>₹{order.total_amount}</td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    background: order.status === 'delivered' ? '#dcfce7' : (order.status === 'out for delivery' ? '#e0f2fe' : (order.status === 'cancelled' ? '#fee2e2' : '#f1f5f9')),
                                                    color: order.status === 'delivered' ? '#166534' : (order.status === 'out for delivery' ? '#0369a1' : (order.status === 'cancelled' ? '#991b1b' : '#475569'))
                                                }}>
                                                    {order.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.25rem', color: '#94a3b8', fontSize: '0.875rem' }}>{order.address}</td>
                                            <td style={{ padding: '1.25rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button onClick={() => { setSelectedOrder(order); setEditData({ status: order.status, delivery_date: order.delivery_date || '', delivery_time: order.delivery_time || '' }); }} style={{ padding: '0.5rem 1rem', background: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>✏️ Manage</button>
                                                    <button onClick={() => handleDeleteOrder(order.id)} style={{ padding: '0.5rem 1rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>🗑️ Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No orders found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'support' && (
                        <div style={{ animation: 'fadeIn 0.5s ease' }}>
                            <h2 style={{ color: '#cbd5e1', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                💬 Support Desk
                            </h2>

                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                {(() => {
                                    const grouped = supportMessages.reduce((acc, msg) => {
                                        const key = `${msg.user_id}-${msg.order_id}-${msg.lab_booking_id}`;
                                        if (!acc[key]) acc[key] = {
                                            user_id: msg.user_id,
                                            user_name: msg.user_name,
                                            user_email: msg.user_email,
                                            order_id: msg.order_id,
                                            lab_id: msg.lab_booking_id,
                                            messages: []
                                        };
                                        acc[key].messages.push(msg);
                                        return acc;
                                    }, {});

                                    const groups = Object.values(grouped);

                                    return groups.length === 0 ? (
                                        <div style={{ padding: '4rem', textAlign: 'center', background: 'white', borderRadius: '20px', color: '#94a3b8' }}>
                                            No support queries found.
                                        </div>
                                    ) : (
                                        groups.map((group, idx) => (
                                            <div key={idx} style={{
                                                background: '#ffffff',
                                                borderRadius: '24px',
                                                overflow: 'hidden',
                                                boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                                                border: '1px solid #e2e8f0',
                                                display: 'flex',
                                                flexDirection: 'column'
                                            }}>
                                                {/* Card Header - WhatsApp Theme */}
                                                <div style={{
                                                    padding: '1rem 1.5rem',
                                                    background: '#075e54',
                                                    color: 'white',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center'
                                                }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>👤</div>
                                                        <div>
                                                            <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{group.user_name}</div>
                                                            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{group.user_email}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <span style={{
                                                            padding: '6px 12px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 'bold',
                                                            background: 'rgba(255,255,255,0.2)',
                                                            color: 'white',
                                                            letterSpacing: '0.5px'
                                                        }}>
                                                            {group.order_id ? `ORDER #${group.order_id}` : `LAB #${group.lab_id}`}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Chat Body - WhatsApp Pattern */}
                                                <div style={{
                                                    height: '300px',
                                                    overflowY: 'auto',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '12px',
                                                    padding: '1.5rem',
                                                    background: '#e5ddd5',
                                                    backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
                                                    backgroundBlendMode: 'overlay'
                                                }}>
                                                    {[...group.messages].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).map((m, mIdx) => (
                                                        <div key={mIdx} style={{
                                                            alignSelf: m.sender_role === 'user' ? 'flex-start' : 'flex-end',
                                                            background: m.sender_role === 'user' ? '#ffffff' : '#dcf8c6',
                                                            color: '#cbd5e1',
                                                            padding: '10px 14px',
                                                            borderRadius: m.sender_role === 'user' ? '0 12px 12px 12px' : '12px 12px 0 12px',
                                                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                                            maxWidth: '85%',
                                                            fontSize: '0.9rem',
                                                            position: 'relative'
                                                        }}>
                                                            {m.image_url && (
                                                                <div style={{ marginBottom: '8px' }}>
                                                                    <img src={m.image_url} alt="Uploaded" style={{ maxWidth: '100%', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
                                                                </div>
                                                            )}
                                                            {m.message}
                                                            <div style={{
                                                                fontSize: '0.65rem', color: '#999', textAlign: 'right', marginTop: '4px',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px'
                                                            }}>
                                                                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                {m.sender_role === 'admin' && <span style={{ color: '#4fc3f7' }}>✓✓</span>}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Chat Input - WhatsApp Style */}
                                                <div style={{ padding: '0.8rem 1.2rem', background: '#f0f0f0', display: 'flex', gap: '12px', alignItems: 'center' }}>
                                                    <input
                                                        type="file"
                                                        ref={fileInputRef}
                                                        style={{ display: 'none' }}
                                                        accept="image/*"
                                                        onChange={handleImageUpload}
                                                    />
                                                    <div
                                                        onClick={() => {
                                                            setActiveReplyGroup({ userId: group.user_id, orderId: group.order_id, labId: group.lab_id });
                                                            setTimeout(() => fileInputRef.current?.click(), 10);
                                                        }}
                                                        style={{ fontSize: '1.2rem', cursor: 'pointer', color: '#666' }}
                                                    >📎</div>
                                                    <input
                                                        type="text"
                                                        placeholder="Type a reply..."
                                                        value={replyText[`${group.user_id}-${group.order_id}-${group.lab_id}`] || ''}
                                                        onChange={(e) => setReplyText(prev => ({ ...prev, [`${group.user_id}-${group.order_id}-${group.lab_id}`]: e.target.value }))}
                                                        onKeyPress={(e) => e.key === 'Enter' && handleReplySupport(group.user_id, group.order_id, group.lab_id)}
                                                        style={{
                                                            flex: 1,
                                                            padding: '12px 16px',
                                                            borderRadius: '25px',
                                                            border: 'none',
                                                            fontSize: '0.95rem',
                                                            outline: 'none',
                                                            background: 'white',
                                                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => handleReplySupport(group.user_id, group.order_id, group.lab_id)}
                                                        disabled={!(replyText[`${group.user_id}-${group.order_id}-${group.lab_id}`] || '').trim()}
                                                        style={{
                                                            background: (replyText[`${group.user_id}-${group.order_id}-${group.lab_id}`] || '').trim() ? '#075e54' : '#999',
                                                            color: 'white',
                                                            border: 'none',
                                                            width: '45px',
                                                            height: '45px',
                                                            borderRadius: '50%',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontSize: '1.2rem',
                                                            transition: 'all 0.2s',
                                                            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                                        }}
                                                    >
                                                        ➤
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    );
                                })()}
                            </div>

                        </div>
                    )}
                </div>

                {/* Modals */}
                {selectedOrder && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', width: '90%', maxWidth: '500px' }}>
                            <h2 style={{ marginBottom: '1.5rem', color: '#cbd5e1' }}>📦 Manage Order #{selectedOrder.id}</h2>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Status</label>
                                <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '10px' }}>
                                    <option value="pending">Pending</option>
                                    <option value="processing">Processing</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="out for delivery">Out for Delivery</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Delivery Date</label>
                                <input type="date" value={editData.delivery_date} onChange={(e) => setEditData({ ...editData, delivery_date: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '10px' }} />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Delivery Time</label>
                                <input type="time" value={editData.delivery_time} onChange={(e) => setEditData({ ...editData, delivery_time: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '10px' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={handleUpdateOrder} style={{ flex: 1, padding: '0.875rem', background: '#667eea', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Update</button>
                                <button onClick={() => setSelectedOrder(null)} style={{ flex: 1, padding: '0.875rem', background: '#e2e8f0', color: '#94a3b8', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )}

                {selectedLabBooking && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', width: '90%', maxWidth: '500px' }}>
                            <h2 style={{ marginBottom: '1.5rem', color: '#cbd5e1' }}>🧪 Manage Lab Booking #{selectedLabBooking.id}</h2>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Status</label>
                                <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value })} style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '10px' }}>
                                    <option value="Booking Confirmed">Booking Confirmed</option>
                                    <option value="Phlebotomist Assigned">Phlebotomist Assigned</option>
                                    <option value="On the way">On the way</option>
                                    <option value="Sample Collected">Sample Collected</option>
                                    <option value="Report Generated">Report Generated</option>
                                </select>
                            </div>
                            {editData.status === 'Report Generated' && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Report URL</label>
                                    <input type="text" value={editData.report_url} onChange={(e) => setEditData({ ...editData, report_url: e.target.value })} placeholder="https://example.com/report.pdf" style={{ width: '100%', padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '10px', marginBottom: '1rem' }} />

                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Or Upload Report</label>
                                    <input
                                        type="file"
                                        accept=".pdf,image/*"
                                        onChange={async (e) => {
                                            const file = e.target.files[0];
                                            if (!file) return;

                                            const formData = new FormData();
                                            formData.append('file', file);

                                            try {
                                                const res = await fetch(`${API_BASE_URL}/api/upload`, {
                                                    method: 'POST',
                                                    body: formData
                                                });
                                                const data = await res.json();
                                                if (data.url) {
                                                    setEditData(prev => ({ ...prev, report_url: data.url }));
                                                    alert('File uploaded successfully!');
                                                }
                                            } catch (err) {
                                                console.error("Upload failed", err);
                                                alert("Upload failed");
                                            }
                                        }}
                                        style={{ width: '100%', padding: '0.5rem' }}
                                    />
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={handleUpdateLabBooking} style={{ flex: 1, padding: '0.875rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Update</button>
                                <button onClick={() => setSelectedLabBooking(null)} style={{ flex: 1, padding: '0.875rem', background: '#e2e8f0', color: '#94a3b8', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
