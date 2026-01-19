import { db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, updateDoc, deleteDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';

const COLLECTION_NAME = 'tasks';

export const TaskService = {
    // Subscribe to tasks for a specific user
    subscribeToTasks: (userId, callback) => {
        if (!userId) return () => { };

        const q = query(
            collection(db, COLLECTION_NAME),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        );

        return onSnapshot(q, (snapshot) => {
            const tasks = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            callback(tasks);
        });
    },

    // Add a new task
    addTask: async (userId, text, dueDate, priority = 'low', category = 'general', recurrence = 'none', notes = '', steps = [], myDayDate = null) => {
        return addDoc(collection(db, COLLECTION_NAME), {
            userId,
            text,
            completed: false,
            createdAt: serverTimestamp(),
            dueDate: dueDate || null,
            priority,
            category,
            recurrence, // 'none', 'daily', 'weekly', 'monthly'
            notes,
            steps,
            myDayDate
        });
    },

    // Toggle task completion status
    toggleTask: async (taskId, currentStatus) => {
        const taskRef = doc(db, COLLECTION_NAME, taskId);

        // If we are marking as COMPLETED (currentStatus is false)
        if (!currentStatus) {
            const taskSnap = await getDoc(taskRef);
            const taskData = taskSnap.data();

            if (taskData && taskData.recurrence && taskData.recurrence !== 'none') {
                // Calculate next due date
                const now = new Date();
                let nextDate = taskData.dueDate ? new Date(taskData.dueDate) : new Date();

                // If the due date passed, start from today
                if (nextDate < now) nextDate = now;

                if (taskData.recurrence === 'daily') nextDate.setDate(nextDate.getDate() + 1);
                if (taskData.recurrence === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
                if (taskData.recurrence === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);

                // Create the NEXT occurrence
                await addDoc(collection(db, COLLECTION_NAME), {
                    ...taskData,
                    completed: false,
                    createdAt: serverTimestamp(),
                    dueDate: nextDate.toISOString(),
                    // We keep exact same text, priority, category, recurrence
                });
            }
        }

        return updateDoc(taskRef, {
            completed: !currentStatus
        });
    },

    // Update a task
    updateTask: async (taskId, text, dueDate, priority = 'low', category = 'general', recurrence = 'none', steps = [], myDayDate = null, notes = '') => {
        const taskRef = doc(db, COLLECTION_NAME, taskId);
        // Create an update object with only defined values to avoid overwriting with defaults if not intended,
        // but since we pass 'merged' from App.jsx, passing all is fine.
        return updateDoc(taskRef, {
            text,
            dueDate,
            priority,
            category,
            recurrence,
            steps,
            myDayDate,
            notes
        });
    },

    // Delete a task
    deleteTask: async (taskId) => {
        const taskRef = doc(db, COLLECTION_NAME, taskId);
        return deleteDoc(taskRef);
    },

    // Toggle "My Day" status
    toggleMyDay: async (taskId, isAdded) => {
        const taskRef = doc(db, COLLECTION_NAME, taskId);
        const todayStr = new Date().toDateString();
        return updateDoc(taskRef, {
            myDayDate: isAdded ? todayStr : null
        });
    }
};
