// App.js - Complete React frontend for TODO app
import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL;

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ============ CRUD OPERATIONS ============

  // READ - Fetch all todos
  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
      setError('');
    } catch (err) {
      setError('Error loading todos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // CREATE - Add new todo
  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTodo.trim() })
      });
      
      if (!response.ok) throw new Error('Failed to add todo');
      const savedTodo = await response.json();
      setTodos([savedTodo, ...todos]);
      setNewTodo('');
      setError('');
    } catch (err) {
      setError('Error adding todo: ' + err.message);
    }
  };

  // UPDATE - Toggle complete status
  const toggleComplete = async (id, currentStatus) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentStatus })
      });
      
      if (!response.ok) throw new Error('Failed to update todo');
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => 
        todo._id === id ? updatedTodo : todo
      ));
      setError('');
    } catch (err) {
      setError('Error updating todo: ' + err.message);
    }
  };

  // UPDATE - Edit todo text
  const startEdit = (todo) => {
    setEditingId(todo._id);
    setEditText(todo.text);
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) {
      cancelEdit();
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: editText.trim() })
      });
      
      if (!response.ok) throw new Error('Failed to save edit');
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => 
        todo._id === id ? updatedTodo : todo
      ));
      cancelEdit();
      setError('');
    } catch (err) {
      setError('Error saving edit: ' + err.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // DELETE - Remove todo
  const deleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this todo?')) return;
    
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete todo');
      setTodos(todos.filter(todo => todo._id !== id));
      setError('');
    } catch (err) {
      setError('Error deleting todo: ' + err.message);
    }
  };

  // Load todos on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // ============ RENDER ============
  return (
    <div className="app-container">
      <div className="todo-card">
        <header>
          <h1>
            <span className="icon">✓</span> 
            TODO App
            <span className="badge">{todos.length}</span>
          </h1>
        </header>

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <span>⚠️</span> {error}
            <button onClick={() => setError('')} className="close-error">×</button>
          </div>
        )}

        {/* Add Todo Form */}
        <form onSubmit={addTodo} className="todo-form">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="What do you need to do?"
            className="todo-input"
          />
          <button type="submit" className="btn btn-add">
            <span>+</span> Add
          </button>
        </form>

        {/* Loading State */}
        {loading && (
          <div className="loading">
            <span className="spinner"></span> Loading...
          </div>
        )}

        {/* Todo List */}
        {!loading && (
          <ul className="todo-list">
            {todos.length === 0 ? (
              <li className="empty-state">
                <div className="empty-icon">📋</div>
                <p>No todos yet. Add one above!</p>
              </li>
            ) : (
              todos.map((todo) => (
                <li key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  
                  {/* Checkbox / Toggle */}
                  <button 
                    className="btn-toggle"
                    onClick={() => toggleComplete(todo._id, todo.completed)}
                    aria-label="Toggle complete"
                  >
                    {todo.completed ? '✅' : '◻️'}
                  </button>

                  {/* Todo Text or Edit Input */}
                  {editingId === todo._id ? (
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && saveEdit(todo._id)}
                      className="edit-input"
                      autoFocus
                    />
                  ) : (
                    <span className="todo-text" onClick={() => startEdit(todo)}>
                      {todo.text}
                    </span>
                  )}

                  {/* Action Buttons */}
                  <div className="todo-actions">
                    {editingId === todo._id ? (
                      <>
                        <button 
                          onClick={() => saveEdit(todo._id)} 
                          className="btn btn-save"
                          title="Save"
                        >
                          💾
                        </button>
                        <button 
                          onClick={cancelEdit} 
                          className="btn btn-cancel"
                          title="Cancel"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={() => startEdit(todo)} 
                          className="btn btn-edit"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => deleteTodo(todo._id)} 
                          className="btn btn-delete"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;