
import React from 'react';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggle, onDelete, onEdit, onToggleMyDay, onToggleStar }) {
    if (tasks.length === 0) {
        return (
            <div style={{
                textAlign: 'center',
                marginTop: 'var(--spacing-xl)',
                color: 'var(--color-text-dim)'
            }}>
                <p>אין משימות עדיין.</p>
                <p style={{ fontSize: 'var(--font-size-sm)' }}>לחץ על כפתור הפלוס (+) כדי להוסיף משימה.</p>
            </div>
        );
    }

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-md)',
            paddingBottom: '80px' // Space for FAB
        }}>
            {tasks.map(task => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => onToggle(task.id, task.completed)}
                    onDelete={() => onDelete(task.id)}
                    onEdit={() => onEdit(task)}
                    onToggleMyDay={() => onToggleMyDay(task.id, task.myDayDate === new Date().toDateString())}
                    onToggleStar={() => onToggleStar(task.id, task.priority)}
                />
            ))}
        </div>
    );
}
