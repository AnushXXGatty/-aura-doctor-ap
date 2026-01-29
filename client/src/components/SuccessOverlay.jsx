import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PartyPopper, CheckCircle2, MapPin, Truck, Calendar } from 'lucide-react';

const SuccessOverlay = ({ isOpen, onClose, type, details }) => {
    if (!isOpen) return null;

    // Customize based on type
    const isError = type === 'Error';
    const mainColor = isError ? '#ef4444' : '#eab308'; // Red for error, Yellow for success
    const gradient = isError
        ? 'linear-gradient(to right, #f87171, #ef4444, #b91c1c)'
        : 'linear-gradient(to right, #fde047, #eab308, #f59e0b)';

    // Balloons only for success
    const balloons = isError ? [] : Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        color: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#a78bfa'][Math.floor(Math.random() * 5)]
    }));

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(2, 6, 23, 0.9)', backdropFilter: 'blur(12px)',
                    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '2rem'
                }}
            >
                {/* Flying Balloons (Only if not error) */}
                {balloons.map((b) => (
                    <motion.div
                        key={b.id}
                        initial={{ y: '110vh', x: `${b.x}vw`, opacity: 0.8 }}
                        animate={{ y: '-20vh', opacity: 0 }}
                        transition={{
                            duration: 4 + Math.random() * 2,
                            delay: b.delay,
                            repeat: Infinity,
                            ease: "easeOut"
                        }}
                        style={{
                            position: 'absolute',
                            width: '40px',
                            height: '50px',
                            borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
                            background: b.color,
                            boxShadow: `inset -5px -5px 15px rgba(0,0,0,0.2), 0 0 20px ${b.color}44`
                        }}
                    >
                        <div style={{
                            position: 'absolute', bottom: '-10px', left: '50%',
                            width: '2px', height: '40px', background: 'rgba(255,255,255,0.3)'
                        }} />
                    </motion.div>
                ))}

                <motion.div
                    initial={{ scale: 0.8, y: 50, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    transition={{ type: "spring", damping: 15, stiffness: 100 }}
                    style={{
                        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.98) 0%, rgba(15, 23, 42, 0.99) 100%)',
                        border: `2px solid ${isError ? 'rgba(239, 68, 68, 0.4)' : 'rgba(234, 179, 8, 0.4)'}`,
                        borderRadius: '32px',
                        padding: '2rem 1.5rem',
                        maxWidth: '380px',
                        maxHeight: '85vh',
                        width: '90%',
                        textAlign: 'center',
                        position: 'relative',
                        boxShadow: `0 0 80px rgba(0, 0, 0, 0.8), 0 0 30px ${isError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(234, 179, 8, 0.15)'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflowY: 'auto'
                    }}
                >
                    <motion.div
                        animate={isError ? { rotate: [0, 5, -5, 0] } : { rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ display: 'inline-block', marginBottom: '1rem' }}
                    >
                        {isError ? (
                            <div style={{ fontSize: '60px' }}>⚠️</div>
                        ) : (
                            <PartyPopper size={60} color="#eab308" />
                        )}
                    </motion.div>

                    <h1 style={{
                        fontSize: '1.8rem',
                        fontWeight: '900',
                        background: gradient,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '1rem',
                        lineHeight: '1.2',
                        padding: '0.1em 0'
                    }}>
                        {isError ? 'Something Went Wrong...' :
                            type === 'Order' ? 'Order Successfully Placed...' :
                                type === 'Appointment' ? 'Appointment Successfully Booked...' :
                                    type === 'Lab Test' ? 'Lab Test Successfully Booked...' :
                                        'Successfully Placed...'}
                    </h1>

                    <p style={{ color: '#cbd5e1', fontSize: '1rem', marginBottom: '1.5rem' }}>
                        {isError ? (details.message || 'An unexpected error occurred.') : `Your ${type} has been placed successfully.`}
                    </p>

                    <div style={{
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '16px',
                        padding: '1rem',
                        textAlign: 'left',
                        marginBottom: '1.5rem',
                        border: '1px solid rgba(255,255,255,0.1)',
                        width: '100%',
                        fontSize: '0.9rem'
                    }}>
                        {isError ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#f87171' }}>
                                <span>❌ {details.error || 'Please try again later.'}</span>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem', color: 'white' }}>
                                    <CheckCircle2 size={20} color="#22c55e" />
                                    <span>ID: <strong>#{details.id}</strong></span>
                                </div>
                                {details.address && (
                                    <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '1rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                        <MapPin size={18} style={{ marginTop: '2px' }} />
                                        <span>{details.address}</span>
                                    </div>
                                )}
                            </>
                        )}
                        {/* Common Success Details (Only show if NOT error) */}{!isError && (
                            <>
                                {details.date && (
                                    <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '1rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                        <Calendar size={18} style={{ marginTop: '2px' }} />
                                        <span>{details.date} at {details.time}</span>
                                    </div>
                                )}
                                {details.doctor_name && (
                                    <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '1rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                        <span style={{ fontSize: '18px' }}>🩺</span>
                                        <span>with {details.doctor_name}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                    <Calendar size={18} />
                                    <span>Confirmation SMS sent to your phone!</span>
                                </div>
                            </>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', width: '100%' }}>
                        {!isError && (
                            <button
                                onClick={onClose}
                                className="btn-primary"
                                style={{
                                    width: '100%', padding: '0.8rem', borderRadius: '12px', fontSize: '1rem',
                                    fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}
                            >
                                <Truck size={18} /> Track Now
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className={isError ? "btn-primary" : "btn-outline"}
                            style={{
                                width: '100%', padding: '0.8rem', borderRadius: '12px', fontSize: '0.9rem',
                                background: isError ? 'linear-gradient(to right, #ef4444, #b91c1c)' : undefined,
                                color: isError ? 'white' : undefined,
                                border: isError ? 'none' : undefined
                            }}
                        >
                            {isError ? 'Close & Try Again' : 'Continue'}
                        </button>
                    </div>

                    {/* Fun Floating Icons (Only if Success) */}
                    {!isError && (
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            style={{ position: 'absolute', top: '10%', right: '5%', opacity: 0.3 }}
                        >
                            ✨
                        </motion.div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SuccessOverlay;
