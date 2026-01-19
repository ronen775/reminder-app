export const backgroundThemes = [
    { id: 'default', label: 'רגיל', value: 'var(--color-bg)', preview: '#1e293b' },
    { id: 'sunset', label: 'שקיעה', value: 'linear-gradient(135deg, #f97316 0%, #db2777 100%)', preview: 'linear-gradient(135deg, #f97316 0%, #db2777 100%)' },
    { id: 'ocean', label: 'אוקיינוס', value: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)', preview: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)' },
    { id: 'forest', label: 'יער', value: 'linear-gradient(135deg, #10b981 0%, #047857 100%)', preview: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' },
    { id: 'nebula', label: 'נערפילית', value: 'linear-gradient(135deg, #8b5cf6 0%, #4c1d95 100%)', preview: 'linear-gradient(135deg, #8b5cf6 0%, #4c1d95 100%)' },
    { id: 'midnight', label: 'חצות', value: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)', preview: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)' },
    {
        id: 'light',
        label: 'יום',
        value: '#f1f5f9', // Light gray bg
        preview: '#ffffff',
        colors: {
            '--color-bg': '#f1f5f9',
            '--color-surface': '#ffffff',
            '--color-text': '#0f172a',
            '--color-text-dim': '#64748b',
            '--color-border': '#e2e8f0',
            '--calendar-filter': 'invert(0)', // Keep calendar icon dark (original)
            'color-scheme': 'light'           // Force browser to render light controls
        }
    }
];
