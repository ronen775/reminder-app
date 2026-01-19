import ConfirmationModal from './components/ConfirmationModal'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Login'
import TaskList from './components/TaskList'
import NewTaskInput from './components/NewTaskInput'
import Toast from './components/Toast'
import TaskDetails from './components/TaskDetails'
import { TaskService } from './services/TaskService'
import { messaging } from './firebase'
import { getToken, onMessage } from 'firebase/messaging'
import { useEffect, useState } from 'react'
import './App.css'
import { backgroundThemes } from './utils/theme';

import Sidebar from './components/Sidebar'

function AppContent() {
  const { currentUser, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // State for TaskDetails (Side Drawer)
  const [selectedTask, setSelectedTask] = useState(null);

  // Legacy state for editing (we might still use it for NewTaskInput if needed, 
  // but we are moving editing to TaskDetails. For now, we'll keep editingTask null).
  const [editingTask, setEditingTask] = useState(null);

  const [taskToDelete, setTaskToDelete] = useState(null);

  // Navigation State
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [currentView, setCurrentView] = useState('all'); // 'myDay', 'important', 'planned', 'all', 'completed', 'category:...'

  // Theme State
  const [currentThemeId, setCurrentThemeId] = useState(() => localStorage.getItem('appTheme') || 'default');

  const handleThemeChange = (themeId) => {
    setCurrentThemeId(themeId);
    localStorage.setItem('appTheme', themeId);
  };

  const currentTheme = backgroundThemes.find(t => t.id === currentThemeId);
  const currentThemeValue = currentTheme?.value || 'var(--color-bg)';

  // Apply Theme Colors
  useEffect(() => {
    const root = document.documentElement;
    const colors = currentTheme?.colors || {};

    // Reset to defaults (Dark Mode) if no colors defined
    if (!currentTheme?.colors) {
      root.style.removeProperty('--color-bg');
      root.style.removeProperty('--color-surface');
      root.style.removeProperty('--color-text');
      root.style.removeProperty('--color-text-dim');
      root.style.removeProperty('--color-border');
      root.style.removeProperty('--calendar-filter');
      root.style.removeProperty('color-scheme'); // Reset to browser default
    } else {
      // Apply overrides
      Object.entries(colors).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }
  }, [currentThemeId]);

  // Effect 1: Auth, Subscriptions, and Permissions
  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    const unsubscribe = TaskService.subscribeToTasks(currentUser.uid, (data) => {
      setTasks(data);
      setLoading(false);
    });

    // Request Notification Permission
    const requestNotificationPermission = async () => {
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
          console.log('Service Worker registered with scope:', registration.scope);
        }

        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Notification permission granted.');
          if (messaging) {
            onMessage(messaging, (payload) => {
              showLocalNotification(payload.notification?.title, payload.notification?.body);
            });
          }
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
      }
    };
    requestNotificationPermission();

    return () => unsubscribe();
  }, [currentUser]);

  // Effect 2: Client-side scheduler
  useEffect(() => {
    if (tasks.length === 0) return;
    const checkReminders = () => {
      const now = new Date();
      tasks.forEach(task => {
        if (!task.completed && task.dueDate) {
          const taskDate = new Date(task.dueDate);
          const diffInMs = now - taskDate;
          const windowMs = 15000;
          if (diffInMs >= 0 && diffInMs < windowMs) {
            showLocalNotification("תזכורת! ⏰", task.text);
          }
        }
      });
    };
    const intervalId = setInterval(checkReminders, 10000);
    checkReminders();
    return () => clearInterval(intervalId);
  }, [tasks]);

  const showLocalNotification = (title, body) => {
    setToast({ title, body });
    if (Notification.permission === 'granted') {
      try { new Notification(title, { body, icon: '/vite.svg' }); } catch (e) { }
    }
  };

  // CRUD Handlers
  const handleSaveTask = async (text, dueDate, taskId = null, priority = 'low', category = 'general', recurrence = 'none', notes = '', steps = [], myDayDate = null) => {
    try {
      if (taskId) {
        // Legacy update via NewTaskInput (shouldn't be reached if we use TaskDetails)
        await TaskService.updateTask(taskId, text, dueDate, priority, category, recurrence, steps, myDayDate, notes);
        setToast({ title: "עודכן בהצלחה ✅", body: "המשימה עודכנה" });
        setEditingTask(null);
      } else {
        await TaskService.addTask(currentUser.uid, text, dueDate, priority, category, recurrence, notes, steps, myDayDate);
        setToast({ title: "משימה נוצרה 📝", body: `תזכורת נקבעה: ${text}` });
      }
    } catch (error) {
      console.error("Failed to save task", error);
    }
  };

  // New Update Handler for TaskDetails (Supports partial updates & subtasks)
  const handleUpdateTask = async (taskId, updates) => {
    try {
      // We need to pass all fields to updateTask, or updateTask needs to handle partials.
      // Currently TaskService.updateTask expects specific arguments.
      // Let's refactor calling it, or ensure we pass everything.
      // TaskDetails passes only changed fields in 'updates' for local state, 
      // BUT TaskService.updateTask helper is: (taskId, text, dueDate, priority, category, recurrence, steps...)

      // Actually, let's fetch the current task to merge, or better yet, TaskService calls updateDoc.
      // Since TaskService.updateTask arguments are fixed, we should probably update TaskService to accept an object
      // OR we just use the selectedTask state from App to merge.

      // Ideally, we should update TaskService to accept a generic object, but to avoid breaking changes now,
      // let's pass all params from selectedTask merged with updates.

      const t = tasks.find(t => t.id === taskId);
      if (!t) return;

      const merged = { ...t, ...updates };

      await TaskService.updateTask(
        taskId,
        merged.text,
        merged.dueDate,
        merged.priority,
        merged.category,
        merged.recurrence,
        merged.steps,         // New field
        merged.myDayDate,     // New field
        merged.notes          // New field
      );

    } catch (error) {
      console.error("Failed to update task", error);
    }
  };

  const handleToggleTask = async (taskId, currentStatus) => {
    await TaskService.toggleTask(taskId, currentStatus);
  };

  const handleToggleMyDay = async (taskId, currentStatus) => {
    await TaskService.toggleMyDay(taskId, !currentStatus);
    const msg = !currentStatus ? "נוסף ל'היום שלי' ☀️" : "הוסר מ'היום שלי'";
    setToast({ title: msg, body: "" });
  };

  const handleToggleImportance = async (taskId, currentPriority) => {
    const newPriority = currentPriority === 'high' ? 'low' : 'high';
    const taskToUpdate = tasks.find(t => t.id === taskId);
    if (!taskToUpdate) return;

    await TaskService.updateTask(taskId,
      taskToUpdate.text,
      taskToUpdate.dueDate,
      newPriority,
      taskToUpdate.category,
      taskToUpdate.recurrence,
      taskToUpdate.steps,
      taskToUpdate.myDayDate,
      taskToUpdate.notes
    );
  };

  const requestDeleteTask = (taskId) => setTaskToDelete(taskId);

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    await TaskService.deleteTask(taskToDelete);
    setTaskToDelete(null);
    setToast({ title: "נמחק בהצלחה 🗑️", body: "המשימה הוסרה מהרשימה", silent: true });
  };

  // View Filtering Logic
  const getFilteredTasks = () => {
    let filtered = tasks;

    // 1. By View
    switch (currentView) {
      case 'myDay':
        // Show if myDayDate is TODAY
        const todayStr = new Date().toDateString();
        filtered = tasks.filter(t => !t.completed && t.myDayDate === todayStr);
        break;
      case 'important':
        filtered = tasks.filter(t => !t.completed && (t.priority === 'high' || t.priority === 'medium'));
        break;
      case 'planned':
        filtered = tasks.filter(t => !t.completed && t.dueDate);
        break;
      case 'completed':
        filtered = tasks.filter(t => t.completed);
        break;
      case 'all':
      default:
        if (currentView.startsWith('category:')) {
          const cat = currentView.split(':')[1];
          filtered = tasks.filter(t => !t.completed && (t.category === cat));
        } else {
          filtered = tasks.filter(t => !t.completed);
        }
        break;
    }

    // 2. Sort
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    return filtered.sort((a, b) => {
      // Sort by completion first (though we filter out completed usually, except in completed view)
      if (a.completed !== b.completed) return a.completed ? 1 : -1;

      // Then by Priority (High is top)
      const pA = priorityWeight[a.priority] || 1;
      const pB = priorityWeight[b.priority] || 1;
      if (pA !== pB) return pB - pA;

      // Then by Due Date
      if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;

      return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    });
  };

  const filteredTasks = getFilteredTasks();

  // Calculate Counts
  const todayStrCount = new Date().toDateString();
  const taskCounts = {
    myDay: tasks.filter(t => !t.completed && t.myDayDate === todayStrCount).length,
    important: tasks.filter(t => !t.completed && (t.priority === 'high' || t.priority === 'medium')).length,
    planned: tasks.filter(t => !t.completed && t.dueDate).length,
    all: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  };
  tasks.forEach(t => {
    if (!t.completed && t.category) {
      taskCounts[t.category] = (taskCounts[t.category] || 0) + 1;
    }
  });

  // Categories
  const presetCategories = [
    { value: 'all', label: 'הכל' }, // Not used in sidebar list usually, but good for reference
    { value: 'general', label: '📝 כללי' },
  ];
  const existingCategories = new Set(tasks.map(t => t.category || 'general'));
  const customCategories = Array.from(existingCategories)
    .filter(cat => !['general', 'work', 'personal', 'shopping', 'health', 'study'].includes(cat))
    .map(cat => ({ value: cat, label: `🏷️ ${cat}` }));

  const sidebarCategories = [
    { value: 'general', label: '📝 כללי' },
    { value: 'work', label: '💼 עבודה' },
    { value: 'personal', label: '👤 אישי' },
    { value: 'shopping', label: '🛒 קניות' },
    { value: 'health', label: '💊 בריאות' },
    { value: 'study', label: '🎓 לימודים' },
    ...customCategories
  ];

  if (!currentUser) return <Login />;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        currentView={currentView}
        onSelectView={setCurrentView}
        categories={sidebarCategories}
        taskCounts={taskCounts}
        currentThemeId={currentThemeId}
        onSelectTheme={handleThemeChange}
        themes={backgroundThemes}
      />

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        transition: 'margin-right 0.3s ease',
        marginRight: (isSidebarOpen && window.innerWidth > 768) ? '280px' : '0',
        minWidth: 0,       // Prevent flex child from expanding
        overflowX: 'hidden', // Force no horizontal scroll
        background: currentThemeValue, // Apply Custom Background
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed' // Parallax-like effect
      }}>
        <header style={{
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          position: 'sticky', // optional
          top: 0,
          backgroundColor: 'transparent',
          zIndex: 10,
          backdropFilter: 'blur(10px)', // Glassmorphism
          WebkitBackdropFilter: 'blur(10px)' // Safari support
        }}>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-text)' }}
          >
            ☰
          </button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
            {currentView === 'myDay' ? 'היום שלי ☀️' :
              currentView === 'important' ? 'חשוב ⭐' :
                currentView === 'planned' ? 'מתוכנן 📅' :
                  currentView === 'completed' ? 'הושלמו ✅' :
                    currentView === 'all' ? 'כל המשימות' :
                      currentView.startsWith('category:') ? `קטגוריה: ${sidebarCategories.find(c => c.value === currentView.split(':')[1])?.label}` : 'תזכורות'}
          </h1>
        </header>

        <main style={{ flex: 1, padding: '0 20px 80px' }}> {/* Increased bottom padding for FAB */}
          {loading ? (
            <p>טוען...</p>
          ) : (
            <TaskList
              tasks={filteredTasks}
              onToggle={handleToggleTask}
              onDelete={requestDeleteTask}
              onEdit={(task) => setSelectedTask(task)} // Opens TaskDetails
              onToggleMyDay={handleToggleMyDay}
              onToggleStar={handleToggleImportance}
            />
          )}
        </main>
      </div>

      <NewTaskInput
        onSave={handleSaveTask}
        // No taskToEdit passed, so it's always in "Add Mode"
        onCancel={() => { }}
      />

      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          onUpdate={handleUpdateTask}
          onClose={() => setSelectedTask(null)}
          onDelete={() => {
            setSelectedTask(null);
            requestDeleteTask(selectedTask.id);
          }}
        />
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <ConfirmationModal
        isOpen={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDeleteTask}
        title="מחיקת משימה"
        message="האם אתה בטוח שברצונך למחוק משימה זו?"
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
