import React, { useState, useEffect } from 'react';

// Icons
const Icons = {
    Close: () => <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
    Add: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
    Trash: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
    Sun: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" /></svg>,
    Bell: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
    Calendar: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    Repeat: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
    Tag: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 8V3h4z" /></svg>
};

export default function TaskDetails({ task, onUpdate, onClose, onDelete }) {
    const [localTask, setLocalTask] = useState(null);
    const [newStepText, setNewStepText] = useState('');
    const textareaRef = React.useRef(null); // Ref for auto-resize

    useEffect(() => {
        if (task) {
            setLocalTask(JSON.parse(JSON.stringify(task))); // Deep copy
        } else {
            setLocalTask(null);
        }
    }, [task]);

    // Auto-resize textarea on mount/update
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [localTask?.text]);

    if (!localTask) return null;

    const handleChange = (field, value) => {
        const updated = { ...localTask, [field]: value };
        setLocalTask(updated);
        onUpdate(localTask.id, { [field]: value });
    };

    // ... rest of functions

    // In JSX (I'll target the return block with string match for context)


    const toggleMyDay = () => {
        const isAdded = localTask.myDayDate === new Date().toDateString();
        const value = isAdded ? null : new Date().toDateString();
        handleChange('myDayDate', value);
    };

    // --- Steps (Subtasks) Logic ---
    const addStep = (e) => {
        e.preventDefault();
        if (!newStepText.trim()) return;
        const newStep = {
            id: Date.now().toString(),
            text: newStepText,
            completed: false
        };
        const updatedSteps = [...(localTask.steps || []), newStep];
        handleChange('steps', updatedSteps);
        setNewStepText('');
    };

    const toggleStep = (stepId) => {
        const updatedSteps = (localTask.steps || []).map(step =>
            step.id === stepId ? { ...step, completed: !step.completed } : step
        );
        handleChange('steps', updatedSteps);
    };

    const removeStep = (stepId) => {
        const updatedSteps = (localTask.steps || []).filter(step => step.id !== stepId);
        handleChange('steps', updatedSteps);
    };

    const presetCategories = [
        { value: 'general', label: '📝 כללי' },
        { value: 'work', label: '💼 עבודה' },
        { value: 'personal', label: '👤 אישי' },
        { value: 'shopping', label: '🛒 קניות' },
        { value: 'health', label: '💊 בריאות' },
        { value: 'study', label: '🎓 לימודים' }
    ];

    return (
        <>
            {/* Overlay */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 60,
                    animation: 'fadeIn 0.2s'
                }}
            />

            {/* Drawer */}
            <div style={{
                position: 'fixed',
                top: 0, right: 0, bottom: 0, // RTL Sidebar
                width: '100%', maxWidth: '360px',
                backgroundColor: 'var(--color-surface)',
                boxShadow: '-4px 0 20px rgba(0,0,0,0.2)',
                zIndex: 70,
                display: 'flex', flexDirection: 'column',
                transform: 'translateX(0)',
                animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                <style>{`
                    @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
                    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                    .details-group { background: var(--color-bg); margin: 8px 16px; border-radius: 8px; overflow: hidden; }
                    .details-item { display: flex; alignItems: center; gap: 12px; padding: 12px 16px; color: var(--color-text); cursor: pointer; transition: background 0.2s; }
                    .details-item:hover { background: rgba(255,255,255,0.05); }
                    .details-item svg { color: var(--color-text-dim); }
                    .details-input { background: transparent; border: none; color: inherit; font-size: inherit; width: 100%; outline: none; }
                    /* Fix for select dropdowns in dark mode */
                    select option { background-color: var(--color-surface); color: var(--color-text); }
                    /* Invert calendar icon dynamically */
                    input[type="datetime-local"]::-webkit-calendar-picker-indicator { filter: var(--calendar-filter, invert(1)); cursor: pointer; }
                `}</style>

                {/* Header */}
                <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--color-border)' }}>
                    <div
                        onClick={() => handleChange('completed', !localTask.completed)}
                        style={{ cursor: 'pointer', color: localTask.completed ? 'var(--color-success)' : 'var(--color-text-dim)' }}
                    >
                        {localTask.completed ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                        ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
                        )}
                    </div>
                    <textarea
                        ref={textareaRef}
                        value={localTask.text}
                        onChange={(e) => handleChange('text', e.target.value)}
                        rows={1}
                        onInput={(e) => {
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                        style={{
                            flex: 1, background: 'transparent', border: 'none',
                            fontSize: '1.2rem', fontWeight: 'bold',
                            textDecoration: localTask.completed ? 'line-through' : 'none',
                            color: localTask.completed ? 'var(--color-text-dim)' : 'var(--color-text)',
                            resize: 'none',
                            overflow: 'hidden',
                            fontFamily: 'inherit',
                            lineHeight: '1.3',
                            minWidth: 0,            // Critical for flex child shrinking
                            wordBreak: 'break-all', // Force break for long strings without spaces
                            whiteSpace: 'pre-wrap'
                        }}
                    />
                    <div
                        onClick={() => handleChange('priority', localTask.priority === 'high' ? 'low' : 'high')}
                        style={{ cursor: 'pointer', color: localTask.priority === 'high' ? 'var(--color-warning)' : 'var(--color-text-dim)' }}
                    >
                        {localTask.priority === 'high' ? '⭐' : '☆'}
                    </div>
                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        title="סגור"
                    >
                        <Icons.Close />
                    </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '20px' }}>

                    {/* Steps / Subtasks */}
                    <div className="details-group" style={{ padding: '8px 0' }}>
                        {(localTask.steps || []).map(step => (
                            <div key={step.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', gap: '12px' }}>
                                <div
                                    onClick={() => toggleStep(step.id)}
                                    style={{
                                        width: '18px', height: '18px', borderRadius: '50%', border: '2px solid var(--color-text-dim)',
                                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        backgroundColor: step.completed ? 'var(--color-text-dim)' : 'transparent'
                                    }}
                                >
                                    {step.completed && <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-bg)', borderRadius: '50%' }} />}
                                </div>
                                <span style={{
                                    flex: 1,
                                    textDecoration: step.completed ? 'line-through' : 'none',
                                    color: step.completed ? 'var(--color-text-dim)' : 'var(--color-text)'
                                }}>{step.text}</span>
                                <button onClick={() => removeStep(step.id)} style={{ background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer' }}>×</button>
                            </div>
                        ))}
                        <form onSubmit={addStep} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', gap: '12px' }}>
                            <Icons.Add />
                            <input
                                placeholder="הוסף שלב"
                                value={newStepText}
                                onChange={e => setNewStepText(e.target.value)}
                                className="details-input"
                            />
                        </form>
                    </div>

                    {/* My Day Toggle */}
                    <div className="details-group">
                        <div className="details-item" onClick={toggleMyDay} style={{ color: localTask.myDayDate === new Date().toDateString() ? '#f59e0b' : 'inherit' }}>
                            <Icons.Sun />
                            <span>{localTask.myDayDate === new Date().toDateString() ? 'נוסף ליום שלי' : 'הוסף ליום שלי'}</span>
                            {localTask.myDayDate === new Date().toDateString() && <button onClick={(e) => { e.stopPropagation(); toggleMyDay(); }} style={{ marginRight: 'auto', background: 'none', border: 'none' }}>✖</button>}
                        </div>
                    </div>

                    {/* Meta Group (Reminders, DueDate, Repeat) */}
                    <div className="details-group">
                        <div className="details-item">
                            <Icons.Bell />
                            <span>הזכר לי</span>
                        </div>
                        <div className="details-item">
                            <Icons.Calendar />
                            <input
                                type="datetime-local"
                                value={localTask.dueDate || ''}
                                onChange={(e) => handleChange('dueDate', e.target.value)}
                                style={{ background: 'transparent', border: 'none', color: 'inherit', fontFamily: 'inherit' }}
                            />
                        </div>
                        <div className="details-item">
                            <Icons.Repeat />
                            <select
                                value={localTask.recurrence || 'none'}
                                onChange={(e) => handleChange('recurrence', e.target.value)}
                                style={{ background: 'transparent', border: 'none', color: 'inherit', width: '100%' }}
                            >
                                <option value="none">ללא חזרה</option>
                                <option value="daily">יומי</option>
                                <option value="weekly">שבועי</option>
                                <option value="monthly">חודשי</option>
                            </select>
                        </div>
                    </div>

                    {/* Category */}
                    <div className="details-group">
                        <div className="details-item">
                            <Icons.Tag />
                            {(!presetCategories.some(c => c.value === localTask.category) && localTask.category !== 'general') ? (
                                <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        className="details-input"
                                        value={localTask.category}
                                        onChange={(e) => handleChange('category', e.target.value)}
                                        placeholder="שם התגית..."
                                        autoFocus
                                    />
                                    <button
                                        onClick={() => handleChange('category', 'general')}
                                        title="חזור לרשימה"
                                        style={{ background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer', fontSize: '1.2rem' }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ) : (
                                <select
                                    value={localTask.category}
                                    onChange={(e) => {
                                        if (e.target.value === 'custom_new_tag_action') {
                                            handleChange('category', ''); // Switch to input mode with empty
                                        } else {
                                            handleChange('category', e.target.value);
                                        }
                                    }}
                                    style={{ background: 'transparent', border: 'none', color: 'inherit', width: '100%', cursor: 'pointer' }}
                                >
                                    {presetCategories.map(cat => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                    <option value="custom_new_tag_action">+ תגית חדשה...</option>
                                </select>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="details-group" style={{ height: '120px' }}>
                        <textarea
                            placeholder="הוסף הערה"
                            value={localTask.notes || ''}
                            onChange={(e) => handleChange('notes', e.target.value)}
                            style={{
                                width: '100%', height: '100%', padding: '12px 16px', background: 'transparent',
                                border: 'none', resize: 'none', color: 'inherit', fontFamily: 'inherit'
                            }}
                        />
                    </div>

                </div>

                {/* Footer */}
                <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>
                    <span>נוצר ב- {localTask.createdAt ? new Date(localTask.createdAt.seconds * 1000).toLocaleDateString('he-IL') : 'היום'}</span>
                    <button
                        onClick={() => onDelete(localTask.id)}
                        style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '8px' }}
                    >
                        <Icons.Trash />
                    </button>
                </div>
            </div>
        </>
    );
}
