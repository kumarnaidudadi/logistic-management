# Adding a New Frontend Page

This guide explains how to create a new page. The `Notes` page is used as an example.

## Step 1: Create the Page File

```
frontend/src/pages/Notes/NotesPage.jsx
```

## Step 2: Full Page Template

```jsx
// frontend/src/pages/Notes/NotesPage.jsx
import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import api from '../../services/api';           // Always use this for HTTP calls
import useAuth from '../../hooks/useAuth';       // Access current user/role
import toast from 'react-hot-toast';

const NotesPage = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch on mount
  useEffect(() => {
    api.get('/notes')
      .then(res => setNotes(res.data))
      .catch(() => setError('Failed to load notes'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (title, content) => {
    try {
      const res = await api.post('/notes', { title, content });
      setNotes(prev => [res.data, ...prev]);
      toast.success('Note created!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create note');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col">
        <Navbar title="Notes" />
        <main className="flex-1 p-6">
          <h2 className="text-xl font-bold text-white mb-6">Notes</h2>

          {loading && <p className="text-slate-400">Loading...</p>}
          {error && <div className="p-3 rounded-lg bg-red-900/20 border border-red-800 text-red-300 text-sm">{error}</div>}

          {/* Notes list */}
          <div className="space-y-3">
            {notes.map(note => (
              <div key={note.note_id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <h3 className="text-white font-medium">{note.title}</h3>
                <p className="text-slate-400 text-sm mt-1">{note.content}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default NotesPage;
```

## Step 3: Add Route in `App.jsx`

```jsx
// In frontend/src/App.jsx
import NotesPage from './pages/Notes/NotesPage';

// Inside <Routes>:
<Route path="/notes" element={
  <PrivateRoute>
    <RoleGuard allowedRoles={['Admin', 'Operations']} fallback={<Navigate to="/dashboard" replace />}>
      <NotesPage />
    </RoleGuard>
  </PrivateRoute>
} />
```

## Step 4: Add to Sidebar Navigation

```jsx
// In frontend/src/components/Sidebar.jsx
// Add to NAV_ITEMS array:
{ label: 'Notes', path: '/notes', icon: FileText, roles: ['Admin', 'Operations'] },
```

## Rules to Follow

1. **Always import `api` from `services/api.js`** — never use raw fetch or a new axios instance
2. **Always show loading state** — use skeleton loaders or spinner
3. **Always handle errors** — show error message, never let the screen go blank
4. **Use `useAuth()`** to get current user/role — never read localStorage directly
5. **Wrap with `RoleGuard`** if the page is role-restricted
6. **Use `StatusBadge`** for any status field
7. **Toast on success and error** — always give the user feedback
