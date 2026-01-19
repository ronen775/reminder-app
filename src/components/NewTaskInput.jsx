import React, { useState, useEffect } from 'react';
import { parseVoiceCommand } from '../utils/smartParser';

// ... (keep Icons object, adding Mic icon)
const Icons = {
    // ... existing icons
    Close: () => <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
    Add: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
    Trash: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
    Sun: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" /></svg>,
    Bell: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
    Calendar: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    Repeat: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
    Tag: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 8V3h4z" /></svg>,
    Flag: () => <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-8a2 2 0 01-2-2V5a2 2 0 012-2h11l5 4h6a2 2 0 012 2v11l-5-4h-5l-5-4H3z" /></svg>,
    Mic: () => <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg> // New Mic Icon
};

export default function NewTaskInput({ onSave, taskToEdit, onCancel }) {
    // Current State
    const [isOpen, setIsOpen] = useState(false);

    // Voice State
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState(null);

    // Form State
    const [text, setText] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [priority, setPriority] = useState('low');
    const [recurrence, setRecurrence] = useState('none');
    const [category, setCategory] = useState('general');
    const [notes, setNotes] = useState('');
    const [isMyDay, setIsMyDay] = useState(false);

    const [steps, setSteps] = useState([]);
    const [newStepText, setNewStepText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initialize Speech Recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognizer = new SpeechRecognition();
            recognizer.lang = 'he-IL'; // Hebrew
            recognizer.continuous = false;
            recognizer.interimResults = false;

            recognizer.onstart = () => setIsListening(true);
            recognizer.onend = () => setIsListening(false);
            recognizer.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
            };

            recognizer.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                console.log("Recorded:", transcript);

                // Parse the "AI" command
                const parsed = parseVoiceCommand(transcript);

                setText(parsed.text);
                if (parsed.dueDate) setDueDate(parsed.dueDate);
                if (parsed.priority) setPriority(parsed.priority);
                if (parsed.category) setCategory(parsed.category);
                if (parsed.myDayDate) setIsMyDay(true);

                // Open the modal to show results
                setIsOpen(true);
            };

            setRecognition(recognizer);
        }
    }, []);

    const handleMicClick = () => {
        if (recognition) {
            if (isListening) recognition.stop();
            else recognition.start();
        } else {
            alert("הדפדפן שלך לא תומך בדיבור לטקסט.");
        }
    };

    const handleClose = () => {
        setIsOpen(false);
        // Reset defaults
        setTimeout(() => {
            setText('');
            setDueDate('');
            setPriority('low');
            setCategory('general');
            setRecurrence('none');
            setNotes('');
            setSteps([]);
            setNewStepText('');
            setIsMyDay(false);
            if (onCancel) onCancel();
        }, 300); // Wait for animation
    };

    const addStep = (e) => {
        e.preventDefault();
        if (!newStepText.trim()) return;
        const newStep = {
            id: Date.now().toString(),
            text: newStepText,
            completed: false
        };
        setSteps([...steps, newStep]);
        setNewStepText('');
    };

    const removeStep = (stepId) => {
        setSteps(steps.filter(step => step.id !== stepId));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setIsSubmitting(true);
        const myDayDate = isMyDay ? new Date().toDateString() : null;

        await onSave(text, dueDate || null, taskToEdit ? taskToEdit.id : null, priority, category, recurrence, notes, steps, myDayDate);

        handleClose();
        setIsSubmitting(false);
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
            {/* FAB - Only show when not editing */}
            {!taskToEdit && (
                <div style={{ position: 'fixed', bottom: '24px', left: '24px', display: 'flex', flexDirection: 'column', gap: '16px', zIndex: 10 }}>
                    {/* Mic FAB */}
                    <button
                        onClick={handleMicClick}
                        style={{
                            width: '48px', height: '48px', borderRadius: '24px',
                            backgroundColor: isListening ? '#ef4444' : 'var(--color-surface)',
                            color: isListening ? 'white' : 'var(--color-text)',
                            boxShadow: 'var(--shadow-lg)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            border: '1px solid var(--color-border)',
                            position: 'relative'
                        }}
                        aria-label="Voice Command"
                    >
                        <Icons.Mic />
                        {isListening && (
                            <span style={{
                                position: 'absolute', top: -10, right: -10,
                                display: 'flex', h: '12px', w: '12px'
                            }}>
                                <span style={{
                                    animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
                                    backgroundColor: '#ef4444',
                                    borderRadius: '50%',
                                    height: '100%', width: '100%', display: 'inline-flex', opacity: 0.75
                                }}></span>
                            </span>
                        )}
                        <style>{`@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }`}</style>
                    </button>

                    {/* Add FAB */}
                    <button
                        onClick={() => setIsOpen(true)}
                        style={{
                            width: '56px', height: '56px', borderRadius: '28px',
                            backgroundColor: 'var(--color-primary)',
                            color: 'white',
                            boxShadow: 'var(--shadow-lg)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer'
                        }}
                        aria-label="Add Task"
                    >
                        <Icons.Add />
                    </button>
                </div>
            )}

            {/* Modal/Overlay ... (rest of JSX) */}
            {isOpen && (
                <>
                    <div
                        onClick={handleClose}
                        style={{
                            position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 60,
                            animation: 'fadeIn 0.2s'
                        }}
                    />

                    {/* Drawer Structure (matching TaskDetails) */}
                    <div style={{
                        position: 'fixed',
                        top: 0, right: 0, bottom: 0,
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
                        select option { background-color: var(--color-surface); color: var(--color-text); }
                        input[type="datetime-local"]::-webkit-calendar-picker-indicator { filter: var(--calendar-filter, invert(1)); cursor: pointer; }
                    `}</style>

                        {/* Header */}
                        <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--color-border)' }}>
                            <div style={{ color: 'var(--color-text-dim)' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>
                            </div>
                            <input
                                autoFocus
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="מה יש לך לעשות?"
                                style={{
                                    flex: 1, background: 'transparent', border: 'none',
                                    fontSize: '1.2rem', fontWeight: 'bold',
                                    color: 'var(--color-text)',
                                    outline: 'none'
                                }}
                            />
                            <div
                                onClick={() => setPriority(priority === 'high' ? 'low' : 'high')}
                                style={{ cursor: 'pointer', color: priority === 'high' ? 'var(--color-warning)' : 'var(--color-text-dim)' }}
                            >
                                {priority === 'high' ? '⭐' : '☆'}
                            </div>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '20px' }}>

                            {/* Steps / Subtasks */}
                            <div className="details-group" style={{ padding: '8px 0' }}>
                                {steps.map(step => (
                                    <div key={step.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', gap: '12px' }}>
                                        <div
                                            style={{
                                                width: '18px', height: '18px', borderRadius: '50%', border: '2px solid var(--color-text-dim)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                        />
                                        <span style={{ flex: 1, color: 'var(--color-text)' }}>{step.text}</span>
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
                                <div className="details-item" onClick={() => setIsMyDay(!isMyDay)} style={{ color: isMyDay ? '#f59e0b' : 'inherit' }}>
                                    <Icons.Sun />
                                    <span>{isMyDay ? 'נוסף ליום שלי' : 'הוסף ליום שלי'}</span>
                                    {isMyDay && <button onClick={(e) => { e.stopPropagation(); setIsMyDay(false); }} style={{ marginRight: 'auto', background: 'none', border: 'none' }}>✖</button>}
                                </div>
                            </div>

                            {/* Meta Group */}
                            <div className="details-group">
                                <div className="details-item">
                                    <Icons.Bell />
                                    <span>הזכר לי</span>
                                </div>
                                <div className="details-item">
                                    <Icons.Calendar />
                                    <input
                                        type="datetime-local"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        style={{ background: 'transparent', border: 'none', color: 'inherit', fontFamily: 'inherit' }}
                                    />
                                </div>
                                <div className="details-item">
                                    <Icons.Repeat />
                                    <select
                                        value={recurrence}
                                        onChange={(e) => setRecurrence(e.target.value)}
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
                                    {(!presetCategories.some(c => c.value === category) && category !== 'general') ? (
                                        <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '8px' }}>
                                            <input
                                                className="details-input"
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                                placeholder="שם התגית..."
                                            />
                                            <button
                                                onClick={() => setCategory('general')}
                                                title="חזור לרשימה"
                                                style={{ background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer', fontSize: '1.2rem' }}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ) : (
                                        <select
                                            value={category}
                                            onChange={(e) => {
                                                if (e.target.value === 'custom_new_tag_action') {
                                                    setCategory('');
                                                } else {
                                                    setCategory(e.target.value);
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

                            {/* Notes (Not strictly supported in handleSaveTask yet but let's allow input) */}
                            <div className="details-group" style={{ height: '120px' }}>
                                <textarea
                                    placeholder="הוסף הערה"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    style={{
                                        width: '100%', height: '100%', padding: '12px 16px', background: 'transparent',
                                        border: 'none', resize: 'none', color: 'inherit', fontFamily: 'inherit'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Footer - Actions */}
                        <div style={{ padding: '16px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button
                                onClick={handleClose}
                                style={{
                                    padding: '10px 20px', background: 'transparent', color: 'var(--color-text-dim)',
                                    fontWeight: 500, fontSize: '0.9rem'
                                }}
                            >
                                ביטול
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!text.trim() || isSubmitting}
                                style={{
                                    padding: '10px 24px', backgroundColor: 'var(--color-primary)', color: 'white',
                                    borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem',
                                    opacity: (!text.trim() || isSubmitting) ? 0.7 : 1,
                                    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)'
                                }}
                            >
                                {isSubmitting ? 'שומר...' : 'שמור'}
                            </button>
                        </div>

                    </div>
                </>
            )}
        </>
    );
}
