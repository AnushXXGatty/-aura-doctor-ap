import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Doctors from './Doctors';
import LabTests from './LabTests';

const Appointments = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('doctors'); // 'doctors' or 'labtests'

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            paddingTop: '100px',
            position: 'relative'
        }}>
            <button
                onClick={() => navigate(-1)}
                style={{
                    position: 'absolute', top: '20px', left: '20px', zIndex: 100,
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
                    background: 'rgba(255,255,255,0.1)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
                    color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                    backdropFilter: 'blur(10px)', transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
                ← Back
            </button>
            {/* Header with Tabs */}
            <div style={{
                maxWidth: '1400px',
                margin: '0 auto',
                padding: '0 2rem',
                marginBottom: '2rem'
            }}>
                <h1 style={{
                    fontSize: '3rem',
                    fontWeight: 900,
                    color: 'white',
                    textAlign: 'center',
                    marginBottom: '2rem'
                }}>
                    Appointments
                </h1>

                {/* Tab Buttons */}
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    justifyContent: 'center',
                    marginBottom: '2rem'
                }}>
                    <button
                        onClick={() => setActiveTab('doctors')}
                        style={{
                            padding: '1rem 3rem',
                            fontSize: '1.1rem',
                            fontWeight: '700',
                            background: activeTab === 'doctors'
                                ? 'linear-gradient(135deg, var(--accent-neon), var(--primary))'
                                : 'rgba(255,255,255,0.1)',
                            color: 'white',
                            border: activeTab === 'doctors' ? 'none' : '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '16px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: activeTab === 'doctors' ? '0 8px 32px rgba(234, 179, 8, 0.3)' : 'none',
                            transform: activeTab === 'doctors' ? 'translateY(-2px)' : 'none'
                        }}
                    >
                        👨‍⚕️ Doctor Appointments
                    </button>
                    <button
                        onClick={() => setActiveTab('labtests')}
                        style={{
                            padding: '1rem 3rem',
                            fontSize: '1.1rem',
                            fontWeight: '700',
                            background: activeTab === 'labtests'
                                ? 'linear-gradient(135deg, var(--accent-neon), var(--primary))'
                                : 'rgba(255,255,255,0.1)',
                            color: 'white',
                            border: activeTab === 'labtests' ? 'none' : '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '16px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: activeTab === 'labtests' ? '0 8px 32px rgba(234, 179, 8, 0.3)' : 'none',
                            transform: activeTab === 'labtests' ? 'translateY(-2px)' : 'none'
                        }}
                    >
                        🧪 Lab Tests
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div>
                {activeTab === 'doctors' && <Doctors />}
                {activeTab === 'labtests' && <LabTests />}
            </div>
        </div>
    );
};

export default Appointments;
