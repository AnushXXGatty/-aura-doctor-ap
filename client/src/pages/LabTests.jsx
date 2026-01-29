import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../App';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';
import { Calendar, Clock, MapPin, Phone, TestTube, Activity, Heart, Droplet, Zap, User } from 'lucide-react';
import AuthModal from '../components/AuthModal';
import SuccessOverlay from '../components/SuccessOverlay'; // Added SuccessOverlay

const LabTests = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [tests, setTests] = useState([]);
    const [myBookings, setMyBookings] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [bookingForm, setBookingForm] = useState({
        bookingDate: '',
        timeSlot: '',
        address: '',
        contact: ''
    });
    const [activeTab, setActiveTab] = useState('catalog');
    const [bookingSuccess, setBookingSuccess] = useState({ visible: false, id: null, address: '' }); // Added state


    useEffect(() => {
        fetchTests();
        if (user) {
            fetchMyBookings();
        }
    }, [user]);

    const fetchTests = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/lab-tests`);
            const data = await res.json();
            setTests(data);
        } catch (err) {
            console.error('Error fetching tests:', err);
        }
    };

    const fetchMyBookings = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/lab-bookings/${user.id}`);
            const data = await res.json();
            setMyBookings(data);
        } catch (err) {
            console.error('Error fetching bookings:', err);
        }
    };

    const handleBookTest = async (e) => {
        e.preventDefault();
        if (!user) {
            setShowAuthModal(true);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/lab-bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    testId: selectedTest.id,
                    ...bookingForm
                })
            });
            const data = await res.json();

            if (data.success) {
                setBookingSuccess({ visible: true, id: data.id, address: bookingForm.address });
                setSelectedTest(null);
                setBookingForm({ bookingDate: '', timeSlot: '', address: '', contact: '' });
                fetchMyBookings();
            }
        } catch (err) {
            console.error('Error booking test:', err);
            alert('Booking failed. Please try again.');
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this lab test booking?")) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/lab-bookings/${bookingId}/cancel`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (res.ok) {
                alert("Lab booking cancelled successfully!");
                fetchMyBookings(); // Refresh the bookings list
            } else {
                const data = await res.json();
                alert("Error: " + (data.error || "Failed to cancel booking"));
            }
        } catch (err) {
            console.error("Cancel booking failed:", err);
            alert("Failed to connect to server.");
        }
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Blood Studies': return <Droplet size={20} color="#ef4444" />;
            case 'Health Checkups': return <Heart size={20} color="#10b981" />;
            case 'Cardiac Risk': return <Activity size={20} color="#f43f5e" />;
            case 'Hormonal Profile': return <Heart size={20} color="#d946ef" />;
            case 'Infection Screening': return <Zap size={20} color="#f59e0b" />;
            case 'Vitamins & Nutrition': return <Activity size={20} color="#3b82f6" />;
            default: return <TestTube size={20} color="#3b82f6" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Booking Confirmed': return '#10b981';
            case 'Phlebotomist Assigned': return '#3b82f6';
            case 'On the way': return '#f59e0b';
            case 'Sample Collected': return '#8b5cf6';
            case 'Report Generated': return '#10b981';
            case 'Cancelled': return '#ef4444';
            default: return '#64748b';
        }
    };

    const groupedTests = tests.reduce((acc, test) => {
        if (!acc[test.category]) acc[test.category] = [];
        acc[test.category].push(test);
        return acc;
    }, {});

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'center' }}>
                <button
                    onClick={() => setActiveTab('catalog')}
                    style={{
                        padding: '0.8rem 2rem',
                        background: activeTab === 'catalog' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                >
                    🧪 Test Catalog
                </button>
                <button
                    onClick={() => setActiveTab('mybookings')}
                    style={{
                        padding: '0.8rem 2rem',
                        background: activeTab === 'mybookings' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                >
                    📋 My Bookings ({myBookings.length})
                </button>
            </div>

            {/* Test Catalog */}
            {activeTab === 'catalog' && (
                <div>
                    {Object.keys(groupedTests).map(category => (
                        <div key={category} style={{ marginBottom: '3rem' }}>
                            <h2 style={{
                                color: 'white',
                                fontSize: '1.8rem',
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                {getCategoryIcon(category)} {category}
                            </h2>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                                gap: '1.5rem'
                            }}>
                                {groupedTests[category].map(test => (
                                    <div key={test.id} className="glass-panel" style={{
                                        padding: '1.5rem',
                                        background: 'rgba(255,255,255,0.05)',
                                        borderRadius: '16px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                            {test.name}
                                        </h3>
                                        <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                            {test.description}
                                        </p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                <TestTube size={14} /> Sample: {test.sample_type}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                <Clock size={14} /> Report: {test.report_time}
                                            </div>
                                            {test.preparation_required !== 'No fasting required' && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#fbbf24' }}>
                                                    <Activity size={14} /> {test.preparation_required}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-neon)' }}>
                                                ₹{test.price}
                                            </span>
                                            <button
                                                onClick={() => {
                                                    if (!user) {
                                                        setShowAuthModal(true);
                                                    } else {
                                                        setSelectedTest(test);
                                                    }
                                                }}
                                                className="btn-primary"
                                                style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                                            >
                                                Book Now
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* My Bookings */}
            {activeTab === 'mybookings' && (
                <div>
                    {myBookings.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem', color: '#cbd5e1' }}>
                            <TestTube size={64} style={{ margin: '0 auto 1rem' }} />
                            <p>No bookings yet. Book your first test!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {myBookings.map(booking => (
                                <div key={booking.id} className="glass-panel" style={{
                                    padding: '2rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                        <div>
                                            <h3 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                                                {booking.test_name}
                                            </h3>
                                            <span style={{
                                                display: 'inline-block',
                                                padding: '4px 12px',
                                                background: `${getStatusColor(booking.tracking_status)}20`,
                                                color: getStatusColor(booking.tracking_status),
                                                borderRadius: '20px',
                                                fontSize: '0.85rem',
                                                fontWeight: '600'
                                            }}>
                                                {booking.tracking_status}
                                            </span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            {booking.tracking_status === 'Cancelled' ? (
                                                /* Cancelled State - Show Book Again button */
                                                <div>
                                                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#ef4444', marginBottom: '0.2rem' }}>
                                                        ❌ Cancelled
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.4rem' }}>
                                                        This lab test booking has been cancelled.
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '0.8rem' }}>
                                                        Need help? <a href="mailto:support@aurahealth.com" style={{ color: '#3b82f6', textDecoration: 'none' }}>support@aurahealth.com</a>
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            setActiveTab('catalog');
                                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                                        }}
                                                        style={{
                                                            background: 'rgba(59, 130, 246, 0.1)',
                                                            color: '#60a5fa',
                                                            border: '1px solid rgba(59, 130, 246, 0.3)',
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '8px',
                                                            cursor: 'pointer',
                                                            fontSize: '0.9rem',
                                                            transition: 'all 0.3s'
                                                        }}
                                                    >
                                                        Book Again
                                                    </button>
                                                </div>
                                            ) : (
                                                /* Normal State - Show Price and Report Time */
                                                <>
                                                    <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--accent-neon)' }}>
                                                        ₹{booking.price}
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                        Report in {booking.report_time}
                                                    </div>
                                                    {booking.tracking_status === 'Report Generated' && booking.report_url && (
                                                        <a
                                                            href={booking.report_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                display: 'inline-block',
                                                                marginTop: '0.5rem',
                                                                padding: '4px 12px',
                                                                background: 'rgba(59, 130, 246, 0.2)',
                                                                color: '#60a5fa',
                                                                borderRadius: '8px',
                                                                textDecoration: 'none',
                                                                fontSize: '0.85rem',
                                                                fontWeight: '600',
                                                                transition: 'background 0.2s'
                                                            }}
                                                            onMouseEnter={(e) => e.target.style.background = 'rgba(59, 130, 246, 0.3)'}
                                                            onMouseLeave={(e) => e.target.style.background = 'rgba(59, 130, 246, 0.2)'}
                                                        >
                                                            📄 View Report
                                                        </a>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Show booking details only if not cancelled */}
                                    {booking.tracking_status !== 'Cancelled' && (
                                        <>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
                                                    <Calendar size={16} /> {new Date(booking.booking_date).toLocaleDateString()}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
                                                    <Clock size={16} /> {booking.time_slot}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
                                                    <User size={16} /> {booking.phlebotomist_name}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
                                                    <Phone size={16} /> {booking.contact}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'start', gap: '8px', color: '#cbd5e1', marginTop: '1rem' }}>
                                                <MapPin size={16} style={{ marginTop: '2px' }} />
                                                <span style={{ fontSize: '0.9rem' }}>{booking.address}</span>
                                            </div>
                                        </>
                                    )}

                                    {/* Cancel Button - Only show for non-cancelled, non-completed bookings */}
                                    {booking.tracking_status !== 'Cancelled' && booking.tracking_status !== 'Sample Collected' && booking.tracking_status !== 'Report Generated' && (
                                        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleCancelBooking(booking.id)}
                                                style={{
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    color: '#ef4444',
                                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                                    padding: '8px 16px',
                                                    fontSize: '0.85rem',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    fontWeight: '600',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                                                    e.target.style.borderColor = '#ef4444';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                                                    e.target.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                                                }}
                                            >
                                                Cancel Booking
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Booking Modal */}
            {selectedTest && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'rgba(15, 23, 42, 0.98)',
                        borderRadius: '24px',
                        padding: '4rem',
                        maxWidth: '850px',
                        width: '95%',
                        border: '2px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                    }}>
                        <h2 style={{ color: 'white', marginBottom: '1rem' }}>Book {selectedTest.name}</h2>
                        <p style={{ color: '#cbd5e1', marginBottom: '2rem' }}>₹{selectedTest.price}</p>

                        <form onSubmit={handleBookTest}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ color: 'white', display: 'block', marginBottom: '0.5rem' }}>Preferred Date</label>
                                <input
                                    type="date"
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                    value={bookingForm.bookingDate}
                                    onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.8rem',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ color: 'white', display: 'block', marginBottom: '0.5rem' }}>Time Slot</label>
                                <select
                                    required
                                    value={bookingForm.timeSlot}
                                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '0.8rem',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white'
                                    }}
                                >
                                    <option value="" style={{ color: 'black' }}>Select time</option>
                                    <option value="6:00 AM - 8:00 AM" style={{ color: 'black' }}>6:00 AM - 8:00 AM</option>
                                    <option value="8:00 AM - 10:00 AM" style={{ color: 'black' }}>8:00 AM - 10:00 AM</option>
                                    <option value="10:00 AM - 12:00 PM" style={{ color: 'black' }}>10:00 AM - 12:00 PM</option>
                                    <option value="12:00 PM - 2:00 PM" style={{ color: 'black' }}>12:00 PM - 2:00 PM</option>
                                    <option value="2:00 PM - 4:00 PM" style={{ color: 'black' }}>2:00 PM - 4:00 PM</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ color: 'white', display: 'block', marginBottom: '0.5rem' }}>Home Address</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={bookingForm.address}
                                    onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                                    placeholder="Enter your complete address"
                                    style={{
                                        width: '100%',
                                        padding: '0.8rem',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ color: 'white', display: 'block', marginBottom: '0.5rem' }}>Contact Number</label>
                                <input
                                    type="tel"
                                    required
                                    value={bookingForm.contact}
                                    onChange={(e) => setBookingForm({ ...bookingForm, contact: e.target.value })}
                                    placeholder="10-digit mobile number"
                                    style={{
                                        width: '100%',
                                        padding: '0.8rem',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'white'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setSelectedTest(null)}
                                    className="btn-outline"
                                    style={{ flex: 1, padding: '0.8rem' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    style={{ flex: 1, padding: '0.8rem' }}
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Auth Modal for Login Prompt */}
            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Login Required"
                message="Please sign in to your Aura account to book a lab test. Our home sample collection service is just a login away!"
            />
            <SuccessOverlay
                isOpen={bookingSuccess.visible}
                onClose={() => { setBookingSuccess({ visible: false, id: null, address: '' }); setActiveTab('mybookings'); }}
                type="Lab Test"
                details={{ id: bookingSuccess.id, address: bookingSuccess.address }}
            />
        </div>
    );
};

export default LabTests;
