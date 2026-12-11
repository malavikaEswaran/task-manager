const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done'
};

function formatDate(dateString) {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'done') return false;
  const todayUtc = new Date().toISOString().slice(0, 10);
  const dueUtc = task.dueDate.slice(0, 10);
  return dueUtc < todayUtc;
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const formattedDue = formatDate(task.dueDate);
  const overdue = isOverdue(task);

  return (
    <article className={`card task-card ${task.status === 'done' ? 'task-done' : ''}`}>
      <div className="task-card-top">
        <div className="task-main">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
            <span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span>
          </div>

          {task.description && <p className="task-description">{task.description}</p>}
        </div>
      </div>

      <div className="task-card-footer">
        <div className="task-meta">
          {formattedDue ? (
            <span className={`due-date ${overdue ? 'overdue' : ''}`}>
              Due {formattedDue}
              {overdue ? ' (Overdue)' : ''}
            </span>
          ) : (
            <span className="due-date muted">No due date</span>
          )}
        </div>

        <div className="task-actions">
          <label className="sr-only" htmlFor={`status-${task._id}`}>
            Change status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            className="status-select"
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(task._id)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
