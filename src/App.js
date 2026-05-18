import React, { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingIndex, setEditingIndex] = useState(-1);
  const [editText, setEditText] = useState("");
  const inputRef = useRef(null);

  const handleAdd = () => {
    if (!task.trim()) return;
    setTodos([...todos, { text: task.trim(), completed: false }]);
    setTask("");
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem("todos");
      if (raw) setTodos(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load todos", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("todos", JSON.stringify(todos));
    } catch (e) {
      console.error("Failed to save todos", e);
    }
  }, [todos]);

  const toggleComplete = (index) => {
    const updatedTodos = [...todos];
    updatedTodos[index].completed = !updatedTodos[index].completed;
    setTodos(updatedTodos);
  };

  const deleteTask = (index) => {
    const filtered = todos.filter((_, i) => i !== index);
    setTodos(filtered);
  };

  const startEdit = (index) => {
    setEditingIndex(index);
    setEditText(todos[index].text);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 0);
  };

  const saveEdit = (index) => {
    const text = editText.trim();
    if (!text) return deleteTask(index);
    const updated = [...todos];
    updated[index].text = text;
    setTodos(updated);
    setEditingIndex(-1);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingIndex(-1);
    setEditText("");
  };

  const clearCompleted = () => {
    setTodos(todos.filter((t) => !t.completed));
  };

  const remaining = todos.filter((t) => !t.completed).length;

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="app-container">
      <h1>To-Do App</h1>
      <div className="input-section">
        <input
          type="text"
          placeholder="Enter a task... (Press Enter to add)"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button onClick={handleAdd}>Add</button>
      </div>

      <div className="controls">
        <div className="filters">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={filter === "active" ? "active" : ""}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>
        <div className="meta">
          <span>{remaining} left</span>
          <button className="clear" onClick={clearCompleted}>
            Clear completed
          </button>
        </div>
      </div>

      <ul>
        {filteredTodos.map((todo, i) => {
          const index = todos.indexOf(todo);
          return (
            <li key={index}>
              {editingIndex === index ? (
                <input
                  ref={inputRef}
                  className="edit-input"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(index);
                    if (e.key === "Escape") cancelEdit();
                  }}
                  onBlur={() => saveEdit(index)}
                />
              ) : (
                <span
                  onClick={() => toggleComplete(index)}
                  onDoubleClick={() => startEdit(index)}
                  className={todo.completed ? "completed" : ""}
                  title="Click to toggle, double-click to edit"
                >
                  {todo.text}
                </span>
              )}
              <button
                className="delete-button"
                onClick={() => deleteTask(index)}
              >
                ❌
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default App;
