import { useState } from "react";
import Pagination from "@mui/material/Pagination";
import Add from "@mui/icons-material/Add";
import Search from "@mui/icons-material/Search";
import Close from "@mui/icons-material/Close";
import CheckList from "@mui/icons-material/PlaylistAddCheckRounded";
import TodoItem from "./components/TodoList/TodoItem";
import useTodo from "./hooks/useTodo";
import "./App.css";

export default function App({ btnSound }) {
  const state = useTodo();
  const { todos, currentPage, pages, visible, setPage, notice } = state;
  const [searchOpen, setSearchOpen] = useState(false);
  const completed = todos.filter(task => task.completed).length;
  const filters = [
    ["all", "All", todos.length],
    ["in-progress", "In progress", todos.length - completed],
    ["completed", "Completed", completed],
  ];

  function search(value) {
    state.setSearchQuery(value);
    setPage(1);
  }

  return (
    <section className="todo-app" aria-labelledby="todo-title"
      onClick={event => { if (event.target.closest("button, input[type=checkbox]")) btnSound?.(); }}>
      <div className="work-intro">
        <h1 id="todo-title">Todo<span>.</span></h1>
        <button className="todo-search" aria-label={searchOpen ? "Close search" : "Search tasks"} aria-expanded={searchOpen}
          onClick={() => { if (searchOpen) search(""); setSearchOpen(!searchOpen); }}>
          {searchOpen ? <Close /> : <Search />}
        </button>
      </div>

      <form className="todo-add" onSubmit={event => { event.preventDefault(); state.addTodo(); }}>
        <input aria-label="New task" placeholder="Add a new task" value={state.input}
          onChange={event => state.setInput(event.target.value)} />
        <button><Add fontSize="small" /> Add</button>
      </form>

      {searchOpen && (
        <input autoFocus type="search" aria-label="Search tasks" placeholder="Search tasks"
          value={state.searchQuery} onChange={event => search(event.target.value)} />
      )}
      <div role="group" aria-label="Filter tasks" className="todo-filters">
        {filters.map(([id, label, count]) => (
          <button key={id} aria-pressed={state.filterStatus === id}
            onClick={() => { state.setFilterStatus(id); setPage(1); }}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {visible.length ? (
        <ul className="todo-list">
          {visible.map(task => <TodoItem key={task.id} task={task} state={state} />)}
        </ul>
      ) : (
        <div className="todo-empty">
          <CheckList fontSize="large" />
          <p>{todos.length ? "No matching tasks" : "Add your first task above"}</p>
          {!!todos.length && <button onClick={() => {
            state.setFilterStatus("all");
            search("");
          }}>Show all tasks</button>}
        </div>
      )}
      {pages > 1 && (
        <Pagination count={pages} page={currentPage} onChange={(_, page) => setPage(page)}
          siblingCount={0} size="small" color="primary" />
      )}
      <div role="status" className={notice?.error ? "todo-feedback is-error" : "todo-feedback"}>
        {notice?.text}
        {notice && <button aria-label="Dismiss" onClick={() => state.setNotice(null)}><Close fontSize="small" /></button>}
      </div>
    </section>
  );
}
