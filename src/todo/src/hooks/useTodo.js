import { useState, useEffect } from "react";

function useStoredValue(key, initial, restore = value => value) {
  const [value, setValue] = useState(() => {
    try {
      return restore(JSON.parse(localStorage.getItem(key)) ?? initial);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Tasks still work in memory if storage is disabled or full.
    }
  }, [key, value]);
  return [value, setValue];
}

const pageSize = 5;

export default function useTodo() {
  const [todos, setTodos] = useStoredValue("todos", [], saved =>
    saved.map((task, index) => ({ ...task, id: task.id ?? index + 1 }))
  );
  const [input, setInput] = useStoredValue("input", "");
  const [editText, setEditText] = useStoredValue("editText", "");
  const [editingIndex, setEditingIndex] = useStoredValue("editingIndex", null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Retain task references through search, sort and pagination. Existing
  // tasks can share both a name and timestamp, so neither identifies a row.
  const query = searchQuery.trim().toLowerCase();
  const matches = todos
    .filter(todo => todo.text.toLowerCase().includes(query) &&
      (filterStatus === "all" || todo.completed === (filterStatus === "completed")))
    .sort((a, b) => Number(a.completed) - Number(b.completed) ||
      new Date(b.createdAt) - new Date(a.createdAt));
  const pages = Math.ceil(matches.length / pageSize);
  const currentPage = Math.min(page, pages || 1);
  const visible = matches.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (currentPage !== page) setPage(currentPage);
  }, [currentPage, page]);

  function startEditing(task) {
    setEditingIndex(task ? todos.indexOf(task) : null);
    setEditText(task?.text ?? "");
  }

  function addTodo() {
    if (!input.trim()) return setNotice({ error: true, text: "Enter a task first." });
    const task = {
      id: todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1,
      text: input.trim(), completed: false, createdAt: new Date().toLocaleString(), completedAt: null,
    };
    if (editingIndex !== null) setEditingIndex(editingIndex + 1);
    setTodos([task, ...todos]);
    setInput("");
    setPage(1);
    setSearchQuery("");
    if (filterStatus === "completed") setFilterStatus("all");
    setNotice({ text: "Task added." });
  }

  function toggleTodo(task) {
    setTodos(todos.map(todo => todo === task ? {
      ...todo,
      completed: !todo.completed,
      completedAt: todo.completed ? null : new Date().toLocaleString(),
    } : todo));
    setNotice({ text: task.completed ? "Task reopened." : "Task completed." });
  }

  function deleteTodo(task) {
    const index = todos.indexOf(task);
    if (index === editingIndex) startEditing(null);
    else if (index < editingIndex) setEditingIndex(editingIndex - 1);
    setTodos(todos.filter(todo => todo !== task));
    setNotice({ text: "Task deleted." });
  }

  function saveEdit() {
    if (!editText.trim()) return setNotice({ error: true, text: "Enter a task first." });
    setTodos(todos.map((todo, i) => i === editingIndex ? { ...todo, text: editText.trim() } : todo));
    startEditing(null);
    setNotice({ text: "Task updated." });
  }

  return {
    todos, visible, input, setInput, addTodo, toggleTodo, deleteTodo, editing: todos[editingIndex],
    startEditing, editText, setEditText, saveEdit, currentPage, pages, setPage,
    searchQuery, setSearchQuery, filterStatus, setFilterStatus, notice, setNotice,
  };
}
