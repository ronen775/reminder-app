import React, { useEffect } from 'react';

export default function Toast({ message, onClose }) {
    useEffect(() => {
        // Play notification sound
        // Using a pleasant 'glass' notification sound
        if (!message.silent) {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.volume = 0.6; // Slightly lower volume for elegance
            audio.play().catch(e => console.log("Audio play blocked:", e));
        }

        const timer = setTimeout(() => {
            onClose();
        }, 5000); // Auto-close after 5 seconds

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            left: '20px',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text)',
            padding: '16px 24px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)',
            borderRight: '4px solid var(--color-primary)', // Changed to Right border for RTL context
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            animation: 'slideIn 0.3s ease-out'
        }}>
            <div style={{ fontSize: '1.2rem' }}>🔔</div>
            <div>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{message.title}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-dim)' }}>{message.body}</div>
            </div>
            <style>{`
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
        </div>
    );
}
