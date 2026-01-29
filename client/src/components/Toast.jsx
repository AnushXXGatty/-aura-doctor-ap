import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ message, type = 'info', onClose, duration = 3000 }) => {
    useEffect(() => {
        if (duration) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle2 size={20} color="#22c55e" />;
            case 'error': return <AlertCircle size={20} color="#ef4444" />;
            default: return <Info size={20} color="#3b82f6" />;
        }
    };

    const getBorderColor = () => {
        switch (type) {
            case 'success': return 'rgba(34, 197, 94, 0.4)';
            case 'error': return 'rgba(239, 68, 68, 0.4)';
            default: return 'rgba(59, 130, 246, 0.4)';
        }
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                style={{
                    position: 'fixed',
                    bottom: '2rem',
                    right: '2rem',
                    zIndex: 10000,
                    background: 'rgba(15, 23, 42, 0.95)',
                    backdropFilter: 'blur(12px)',
                    border: `1px solid ${getBorderColor()}`,
                    padding: '1rem 1.5rem',
                    borderRadius: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
                    minWidth: '300px',
                    maxWidth: '400px'
                }}
            >
                <div style={{ flexShrink: 0 }}>
                    {getIcon()}
                </div>
                <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, color: '#f8fafc', fontSize: '0.95rem', fontWeight: '500' }}>
                        {message}
                    </p>
                </div>
                <button
                    onClick={onClose}
                    style={{ background: 'transparent', border: 'None', cursor: 'pointer', color: '#64748b' }}
                >
                    <X size={16} />
                </button>
            </motion.div>
        </AnimatePresence>
    );
};

export default Toast;
