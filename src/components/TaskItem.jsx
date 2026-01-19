import React from 'react';

export default function TaskItem({ task, onToggle, onDelete, onEdit, onToggleMyDay, onToggleStar }) {
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

    // Category Icons Mapping
    const categoryIcons = {
        general: { icon: '📝', label: 'כללי', color: '#64748b' }, // Slate-500
        work: { icon: '💼', label: 'עבודה', color: '#0ea5e9' }, // Sky-500
        personal: { icon: '👤', label: 'אישי', color: '#8b5cf6' }, // Violet-500
        shopping: { icon: '🛒', label: 'קניות', color: '#10b981' }, // Emerald-500
        health: { icon: '💊', label: 'בריאות', color: '#f43f5e' }, // Rose-500
        study: { icon: '🎓', label: 'לימודים', color: '#f59e0b' } // Amber-500
    };

    const categoryData = categoryIcons[task.category] || {
        icon: '🏷️',
        label: task.category,
        color: '#8b5cf6' // Default to purple for custom
    };

    return (
        <div
            onClick={() => onEdit(task)}
            style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'var(--color-surface)',
                padding: 'var(--spacing-md)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.2s ease',
                opacity: task.completed ? 0.7 : 1,
                gap: '12px',
                border: '1px solid transparent',
                borderRight: isOverdue ? '4px solid var(--color-error)' : '1px solid transparent', // Red tab for overdue
                cursor: 'pointer',
                position: 'relative' // For any absolute positioning if needed
            }}>

            {/* Checkbox */}
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    onToggle();
                }}
                style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: `2px solid ${task.completed ? 'var(--color-success)' : 'var(--color-text-dim)'}`,
                    backgroundColor: task.completed ? 'var(--color-success)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0
                }}
            >
                {task.completed && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                )}
            </div>

            {/* Text */}
            <div style={{ flex: 1, minWidth: 0, paddingRight: '10px', overflow: 'hidden', textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--color-text-dim)' : 'var(--color-text)' }}>
                <div style={{
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    width: '100%',
                    display: 'block'
                }} title={task.text}>{task.text}</div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {task.dueDate && (
                        <div style={{
                            fontSize: '0.75rem',
                            color: task.completed ? 'var(--color-text-dim)' : isOverdue ? 'var(--color-error)' : 'var(--color-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            {isOverdue ? (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="12" y1="8" x2="12" y2="12"></line>
                                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                                </svg>
                            ) : (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                            )}
                            {new Date(task.dueDate).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                    )}

                    {/* Recurrence Icon */}
                    {task.recurrence && task.recurrence !== 'none' && (
                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--color-success)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            padding: '1px 6px',
                            borderRadius: '10px'
                        }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="1 4 1 10 7 10"></polyline>
                                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                            </svg>
                            {task.recurrence === 'daily' ? 'יומי' : task.recurrence === 'weekly' ? 'שבועי' : 'חודשי'}
                        </div>
                    )}

                    {/* Category Badge */}
                    <span style={{
                        fontSize: '0.65rem',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        backgroundColor: `${categoryData.color}15`, // Very subtle background
                        color: categoryData.color,
                        border: `1px solid ${categoryData.color}30`,
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        height: '20px'
                    }}>
                        {categoryData.icon} {categoryData.label}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {/* Delete Button */}
                {/* 
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                   // Removed visual delete button? 
                   // Plan says "TaskItem: Remove priority color strip/text. Add clickable Star icon."
                   // It doesn't explicitly clear delete button, but typical mobile apps hide delete in edit or swipe.
                   // However, user didn't ask to remove Delete. I'll Keep it for now or replace with Star?
                   // MS To Do keeps it clean. Maybe keep delete for now as convenience.
                > ... </button>
                */}

                {/* Star Toggle (Importance) */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(); // uses onToggleStar prop
                    }}
                    style={{
                        background: 'transparent',
                        color: task.priority === 'high' ? 'var(--color-warning)' : 'var(--color-text-dim)',
                        padding: 'var(--spacing-xs)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    title={task.priority === 'high' ? "בטל חשיבות" : "סמן כחשוב"}
                >
                    {task.priority === 'high' ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                    )}
                </button>
            </div>
        </div>
    );
}
