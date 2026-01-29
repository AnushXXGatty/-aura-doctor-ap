import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../apiConfig';
import AuthModal from '../components/AuthModal';
import SuccessOverlay from '../components/SuccessOverlay'; // Added SuccessOverlay

const Doctors = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [successDetails, setSuccessDetails] = useState(null);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/doctors`)
            .then(res => res.json())
            .then(data => setDoctors(data));
    }, []);

    const handleBookClick = (doc) => {
        const token = localStorage.getItem('token');
        if (!token) {
            setShowAuthModal(true);
            return;
        }
        setSelectedDoctor(doc);
    };

    const closeBooking = () => {
        setSelectedDoctor(null);
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {doctors.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#cbd5e1', padding: '4rem' }}>
                        <p>Loading Specialists...</p>
                    </div>
                )}
                {doctors.map(doc => (
                    <div key={doc.id} className="glass-panel" style={{
                        padding: '2rem',
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '16px',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <img
                            src={doc.image}
                            alt={doc.name}
                            style={{
                                width: '120px', height: '120px', borderRadius: '50%',
                                objectFit: 'cover', marginBottom: '1rem', border: '3px solid var(--primary)'
                            }}
                        />
                        <h3 style={{ margin: '0.5rem 0', color: 'white' }}>{doc.name}</h3>
                        <p style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>{doc.specialist}</p>
                        <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: '1rem 0' }}>
                            {doc.experience} Experience <br />
                            {doc.contact}
                        </p>
                        <button
                            onClick={() => handleBookClick(doc)}
                            className="btn-primary"
                            style={{ width: '100%' }}
                        >
                            Book Appointment
                        </button>
                    </div>
                ))}
            </div>

            {selectedDoctor && (
                <BookingModal doctor={selectedDoctor} onClose={closeBooking} navigate={navigate} setGlobalSuccess={setSuccessDetails} />
            )}

            <SuccessOverlay
                isOpen={!!successDetails}
                onClose={() => { setSuccessDetails(null); navigate('/dashboard'); }}
                type="Appointment"
                details={successDetails || {}}
            />

            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Book an Aura Expert"
                message="Please sign in to your account to book consultations with our world-class specialists."
            />
        </div>
    );
};

function BookingModal({ doctor, onClose, navigate, setGlobalSuccess }) {
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth');
            return;
        }

        const res = await fetch(`${API_BASE_URL}/api/appointments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                doctor_id: doctor.id,
                doctor_name: doctor.name,
                date: date,
                time: "Assignment Pending",
                type: 'consultation'
            })
        });

        if (res.ok) {
            const data = await res.json();
            setGlobalSuccess({ id: data.id, address: `Date: ${date}` });
            onClose(); // Close modal immediately to show overlay clearly
        } else {
            const errText = await res.text();
            setError(`Failed to book: ${errText}`);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
        }}>
            <div className="glass-panel" style={{
                padding: '4rem', width: '800px', position: 'relative',
                background: 'rgba(15, 23, 42, 0.98)', border: '2px solid var(--primary)',
                borderRadius: '24px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
            }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>

                <h2 style={{ marginBottom: '1.5rem', color: 'white' }}>Book with {doctor.name}</h2>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Preferred Date</label>
                        <input
                            type="date" required
                            min={new Date().toISOString().split('T')[0]}
                            value={date} onChange={e => setDate(e.target.value)}
                            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid #334155', color: 'white' }}
                        />
                    </div>

                    <div style={{ background: 'rgba(79, 70, 229, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px dashed var(--primary)' }}>
                        <p style={{ fontSize: '0.9rem', color: '#cbd5e1', margin: 0 }}>
                            ℹ️ Time slot will be automatically assigned by the administration based on doctor availability.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} className="btn-outline" style={{ flex: 1 }}>Cancel</button>
                        <button type="submit" className="btn-primary" style={{ flex: 1 }}>Confirm Request</button>
                    </div>
                    {error && <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</p>}
                </form>
            </div>
        </div>
    );
}

export default Doctors;
