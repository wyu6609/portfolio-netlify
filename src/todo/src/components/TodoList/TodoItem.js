import { useState } from "react";
import Delete from "@mui/icons-material/DeleteOutlineRounded";
import Edit from "@mui/icons-material/EditOutlined";
import Check from "@mui/icons-material/CheckRounded";
import Close from "@mui/icons-material/CloseRounded";
import ExpandMore from "@mui/icons-material/ExpandMoreRounded";

export default function TodoItem({ task, state }) {
  const [expanded, setExpanded] = useState(false);
  const editing = state.editing === task;
  const cancel = () => state.startEditing(null);

  return (
    <li>
      <div className="todo-row">
        <label className="todo-check">
          <input type="checkbox" aria-label={task.text} checked={task.completed}
            onChange={() => state.toggleTodo(task)} />
        </label>
        {editing ? (
          <>
            <input autoFocus aria-label="Edit task" value={state.editText}
              onChange={event => state.setEditText(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter") state.saveEdit();
                if (event.key === "Escape") cancel();
              }} />
            <button aria-label="Save task" onClick={state.saveEdit}><Check /></button>
            <button aria-label="Cancel edit" onClick={cancel}><Close /></button>
          </>
        ) : (
          <>
            <button className="todo-label" aria-label={"Details for " + task.text}
              aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <span className={task.completed ? "is-complete" : undefined}>{task.text}</span>
              <ExpandMore />
            </button>
            <button aria-label={"Edit " + task.text} onClick={() => state.startEditing(task)}><Edit /></button>
            <button aria-label={"Delete " + task.text} className="todo-delete"
              onClick={() => state.deleteTodo(task)}><Delete /></button>
          </>
        )}
      </div>
      {expanded && (
        <div className="todo-details">
          <span>Added {task.createdAt}</span>
          <span>{task.completed ? "Completed " + task.completedAt : "In progress"}</span>
        </div>
      )}
    </li>
  );
}
