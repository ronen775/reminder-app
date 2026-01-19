
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    try {
      setError('');
      setLoading(true);
      await login();
    } catch (e) {
      console.error(e);
      setError('Failed to log in: ' + e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '60vh',
      textAlign: 'center'
    }}>
      <h2 style={{ marginBottom: 'var(--spacing-md)', fontSize: 'var(--font-size-xl)' }}>
        ברוכים הבאים
      </h2>
      <p style={{ marginBottom: 'var(--spacing-xl)', color: 'var(--color-text-dim)' }}>
        נהל את המשימות והתזכורות שלך ביעילות.
      </p>

      {error && <div style={{ color: 'var(--color-danger)', marginBottom: 'var(--spacing-md)' }}>{error}</div>}

      <button
        onClick={handleLogin}
        disabled={loading}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-sm)',
          backgroundColor: 'white',
          color: 'var(--color-surface)',
          padding: 'var(--spacing-md) var(--spacing-xl)',
          borderRadius: 'var(--radius-full)',
          fontSize: 'var(--font-size-base)',
          fontWeight: 'var(--font-weight-medium)',
          boxShadow: 'var(--shadow-lg)',
          transition: 'transform 0.1s'
        }}
      >
        {/* Google Icon SVG */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M23.52 12.29C23.52 11.43 23.44 10.61 23.3 9.81H12V14.45H18.46C18.18 15.93 17.34 17.18 16.09 18.01V20.97H19.98C22.24 18.89 23.52 15.84 23.52 12.29Z" fill="#4285F4" />
          <path d="M12 24C15.24 24 17.96 22.92 19.98 21.05L16.1 18.01C15.02 18.73 13.63 19.16 12 19.16C8.87 19.16 6.22 17.05 5.27 14.12H1.27V17.21C3.26 21.16 7.37 24 12 24Z" fill="#34A853" />
          <path d="M5.27 14.12C5.03 13.23 4.9 12.31 4.9 11.37C4.9 10.43 5.03 9.51 5.27 8.62V5.51H1.27C0.46 7.12 0 8.93 0 11.37C0 13.81 0.46 15.62 1.27 17.22L5.27 14.12Z" fill="#FBBC05" />
          <path d="M12 3.82C13.76 3.82 15.34 4.43 16.59 5.62L19.46 2.76C17.65 1.07 15.09 0 12 0C7.36 0 3.25 2.84 1.25 6.79L5.25 9.92C6.21 6.99 8.86 3.82 12 3.82Z" fill="#EA4335" />
        </svg>
        <span style={{ color: '#3c4043' }}>
          {loading ? 'מתחבר...' : 'התחבר באמצעות Google'}
        </span>
      </button>
    </div>
  );
}
