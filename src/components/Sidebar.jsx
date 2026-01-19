import React from 'react';

export default function Sidebar({
    isOpen,
    onClose,
    currentView,
    onSelectView,
    categories,
    taskCounts,
    currentThemeId,
    onSelectTheme,
    themes
}) {
    const systemViews = [
        { id: 'myDay', label: 'היום שלי', icon: '☀️', color: '#f59e0b' },
        { id: 'important', label: 'חשוב', icon: '⭐', color: '#ec4899' },
        { id: 'planned', label: 'מתוכנן', icon: '📅', color: '#10b981' },
        { id: 'all', label: 'משימות', icon: '🏠', color: '#3b82f6' },
        { id: 'completed', label: 'הושלמו', icon: '✅', color: '#64748b' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    opacity: isOpen ? 1 : 0,
                    pointerEvents: isOpen ? 'auto' : 'none',
                    transition: 'opacity 0.3s ease',
                    zIndex: 40
                }}
            />

            {/* Sidebar Container */}
            <aside style={{
                position: 'fixed',
                top: 0,
                right: 0, // RTL
                bottom: 0,
                width: '280px',
                backgroundColor: 'var(--color-surface)',
                boxShadow: '-4px 0 15px rgba(0,0,0,0.1)',
                transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 50,
                display: 'flex',
                flexDirection: 'column',
                padding: '20px 0'
            }}>
                {/* User Profile / Header */}
                <div style={{ padding: '0 20px 20px 20px', borderBottom: '1px solid var(--color-border)' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>תזכורות</h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>ניהול משימות חכם</p>
                </div>

                {/* System Views */}
                <nav style={{ padding: '16px 8px', overflowY: 'auto', flex: 1 }}>
                    {systemViews.map(view => (
                        <button
                            key={view.id}
                            onClick={() => {
                                onSelectView(view.id);
                                if (window.innerWidth < 768) onClose();
                            }}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: currentView === view.id ? 'var(--color-bg)' : 'transparent',
                                color: currentView === view.id ? view.color : 'var(--color-text)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                marginBottom: '4px',
                                fontWeight: currentView === view.id ? 600 : 400
                            }}
                        >
                            <span style={{ fontSize: '1.2rem' }}>{view.icon}</span>
                            <span style={{ flex: 1, textAlign: 'right' }}>{view.label}</span>
                            {taskCounts[view.id] > 0 && (
                                <span style={{
                                    fontSize: '0.8rem',
                                    color: 'var(--color-text-dim)',
                                    backgroundColor: 'var(--color-bg)',
                                    padding: '2px 8px',
                                    borderRadius: '10px'
                                }}>
                                    {taskCounts[view.id]}
                                </span>
                            )}
                        </button>
                    ))}

                    <div style={{ margin: '20px 16px 10px 16px', borderTop: '1px solid var(--color-border)' }}></div>
                    <div style={{ padding: '0 16px 8px', fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>רשימות</div>

                    {/* Custom Categories */}
                    {categories.map(cat => (
                        <button
                            key={cat.value}
                            onClick={() => {
                                onSelectView(`category:${cat.value}`);
                                if (window.innerWidth < 768) onClose();
                            }}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: currentView === `category:${cat.value}` ? 'var(--color-bg)' : 'transparent',
                                color: currentView === `category:${cat.value}` ? 'var(--color-primary)' : 'var(--color-text)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                marginBottom: '2px'
                            }}
                        >
                            <span>🏷️</span>
                            <span style={{ flex: 1, textAlign: 'right' }}>{cat.label.replace('🏷️ ', '')}</span>
                            {taskCounts[cat.value] > 0 && (
                                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{taskCounts[cat.value]}</span>
                            )}
                        </button>
                    ))}
                </nav>

                {/* Theme Selector Footer */}
                {themes && (
                    <div style={{ padding: '16px', borderTop: '1px solid var(--color-border)' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', marginBottom: '12px' }}>ערכת נושא</div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {themes.map(theme => (
                                <button
                                    key={theme.id}
                                    onClick={() => onSelectTheme(theme.id)}
                                    title={theme.label}
                                    style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        background: theme.preview,
                                        border: currentThemeId === theme.id ? '2px solid white' : '2px solid transparent',
                                        boxShadow: currentThemeId === theme.id ? '0 0 0 2px var(--color-primary)' : 'none',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
}
