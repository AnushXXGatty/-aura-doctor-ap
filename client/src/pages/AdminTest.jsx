import React from 'react';

// Minimal test component to verify rendering works
const AdminTest = () => {
    return (
        <div style={{
            padding: '2rem',
            background: '#f0f2f5',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <div style={{
                background: 'white',
                padding: '3rem',
                borderRadius: '16px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                textAlign: 'center'
            }}>
                <h1 style={{ color: '#0f172a', marginBottom: '1rem' }}>✅ Admin Component Works!</h1>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
                    If you can see this, the Admin component is rendering correctly.
                </p>
                <p style={{ color: '#94a3b8', marginTop: '1rem' }}>
                    The full admin dashboard should load now.
                </p>
            </div>
        </div>
    );
};

export default AdminTest;
