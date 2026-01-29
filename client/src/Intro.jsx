import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const Intro = ({ onFinish }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onFinish();
        }, 3500); // 3.5s duration
        return () => clearTimeout(timer);
    }, [onFinish]);

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'center', alignItems: 'center', overflow: 'hidden'
        }}>
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="text-gradient"
                style={{ fontSize: '4rem', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}
            >
                AURA
            </motion.div>

            <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                style={{ color: 'var(--primary)', letterSpacing: '0.2em', marginTop: '1rem' }}
            >
                FUTURE OF HEALTHCARE
            </motion.p>

            {/* Decorative circle */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                style={{
                    position: 'absolute', width: '300px', height: '300px',
                    border: '1px dashed var(--primary)', borderRadius: '50%',
                    opacity: 0.2
                }}
            />
        </div>
    );
};

export default Intro;
