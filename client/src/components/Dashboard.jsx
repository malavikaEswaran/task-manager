import { useEffect, useState } from 'react';
import { apiFetch } from '../api/api.js';
import TaskForm from './TaskForm.jsx';
import TaskCard from './TaskCard.jsx';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTasks() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/tasks');
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleSaveTask(payload) {
    if (editingTask) {
      const data = await apiFetch(`/tasks/${editingTask._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setTasks((prev) => prev.map((t) => (t._id === editingTask._id ? data.task : t)));
      setEditingTask(null);
    } else {
      const data = await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setTasks((prev) => [data.task, ...prev]);
    }
  }

  async function handleStatusChange(taskId, status) {
    setError('');
    try {
      const data = await apiFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(taskId) {
    setError('');
    try {
      await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      if (editingTask && editingTask._id === taskId) {
        setEditingTask(null);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length
  };

  const visibleTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <section className="dashboard container">
      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Tasks</span>
          <strong className="stat-value">{counts.all}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">To Do</span>
          <strong className="stat-value">{counts.todo}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">In Progress</span>
          <strong className="stat-value">{counts['in-progress']}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Done</span>
          <strong className="stat-value">{counts.done}</strong>
        </div>
      </div>

      <div className="dashboard-layout">
        <TaskForm
          editingTask={editingTask}
          onSave={handleSaveTask}
          onCancelEdit={() => setEditingTask(null)}
        />

        <div className="task-list-section">
          <div className="list-toolbar">
            <h2>Your Tasks</h2>
            <div className="filter-pills" role="group" aria-label="Filter tasks by status">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`filter-pill ${filter === item.value ? 'active' : ''}`}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label} ({counts[item.value]})
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="card empty-state">Loading your tasks...</div>
          ) : visibleTasks.length === 0 ? (
            <div className="card empty-state">
              <p>
                {tasks.length === 0
                  ? 'No tasks yet. Create your first task using the form.'
                  : 'No tasks match this status filter.'}
              </p>
            </div>
          ) : (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
