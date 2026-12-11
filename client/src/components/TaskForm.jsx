import { useEffect, useState } from 'react';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'todo',
  dueDate: ''
};

export default function TaskForm({ editingTask, onSave, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title || '',
        description: editingTask.description || '',
        status: editingTask.status || 'todo',
        dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : ''
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [editingTask]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Please enter a task title.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        dueDate: form.dueDate || null
      });
      if (!editingTask) {
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <aside className="card task-form-card">
      <div className="card-header-row">
        <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>
        {editingTask && (
          <button type="button" className="btn btn-text btn-sm" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Study for database exam"
            maxLength={120}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Optional notes or steps..."
            maxLength={1000}
          />
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="task-status">Status</label>
            <select id="task-status" name="status" value={form.status} onChange={handleChange}>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="task-dueDate">Due Date</label>
            <input
              id="task-dueDate"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingTask
                ? 'Save Changes'
                : 'Add Task'}
          </button>
        </div>
      </form>
    </aside>
  );
}
