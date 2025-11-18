// To-Do List Application - Main JavaScript File
// ================================================

// ============ DOM Elements ============
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");
const addBtn = document.getElementById("addBtn");
const formSection = document.querySelector(".form");

// ============ Local Storage Keys ============
const TODOS_KEY = "todos";
const COMPLETED_TODOS_KEY = "completedTodos";

// ============ Initialize App ============
document.addEventListener("DOMContentLoaded", () => {
  // Hide form by default
  formSection.style.display = "none";
  loadTodos();
  setupEventListeners();
});

// ============ Event Listeners ============
function setupEventListeners() {
  todoForm.addEventListener("submit", handleAddTodo);
  addBtn.addEventListener("click", handleShowForm);
  document.getElementById("closeFormBtn").addEventListener("click", handleHideForm);
  document.getElementById("cancelFormBtn").addEventListener("click", handleHideForm);
}

// ============ Show Form ============
function handleShowForm() {
  formSection.style.display = "block";
  todoInput.focus();
  // Scroll to form
  formSection.scrollIntoView({ behavior: "smooth" });
}

// ============ Hide Form ============
function handleHideForm() {
  formSection.style.display = "none";
  todoInput.value = "";
}

// ============ Add Todo ============
function handleAddTodo(e) {
  e.preventDefault();

  const taskText = todoInput.value.trim();

  if (taskText === "") {
    alert("Please enter a task!");
    return;
  }

  const newTodo = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toLocaleDateString(),
  };

  // Get existing todos from localStorage
  let todos = getTodosFromStorage();
  todos.push(newTodo);

  // Save to localStorage
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));

  // Clear input and reload
  todoInput.value = "";
  formSection.style.display = "none";
  loadTodos();
}

// ============ Load Todos ============
function loadTodos() {
  const todos = getTodosFromStorage();

  // Clear the list
  todoList.innerHTML = "";

  if (todos.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  // Display each todo
  todos.forEach((todo) => {
    const li = createTodoElement(todo);
    todoList.appendChild(li);
  });
}

// ============ Create Todo Element ============
function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = todo.completed ? "completed" : "";
  li.dataset.id = todo.id;

  li.innerHTML = `
    <p>${escapeHtml(todo.text)}</p>
    <div class="actions">
      <button class="complete" data-id="${todo.id}">Complete</button>
      <button class="edit" data-id="${todo.id}">Edit</button>
      <button class="delete" data-id="${todo.id}">Delete</button>
    </div>
  `;

  // Add event listeners to buttons
  const completeBtn = li.querySelector(".complete");
  const editBtn = li.querySelector(".edit");
  const deleteBtn = li.querySelector(".delete");

  completeBtn.addEventListener("click", () => handleCompleteTodo(todo.id));
  editBtn.addEventListener("click", () => handleEditTodo(todo.id, todo.text));
  deleteBtn.addEventListener("click", () => handleDeleteTodo(todo.id));

  return li;
}

// ============ Complete Todo ============
function handleCompleteTodo(id) {
  let todos = getTodosFromStorage();
  let completedTodos = JSON.parse(
    localStorage.getItem(COMPLETED_TODOS_KEY) || "[]"
  );

  // Find the todo
  const todoIndex = todos.findIndex((todo) => todo.id === id);

  if (todoIndex !== -1) {
    const completedTodo = todos[todoIndex];
    completedTodo.completed = true;
    completedTodo.completedAt = new Date().toLocaleDateString();

    // Move to completed array
    completedTodos.push(completedTodo);
    todos.splice(todoIndex, 1);

    // Update localStorage
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    localStorage.setItem(COMPLETED_TODOS_KEY, JSON.stringify(completedTodos));

    loadTodos();
  }
}

// ============ Edit Todo ============
function handleEditTodo(id, currentText) {
  const newText = prompt("Edit your task:", currentText);

  if (newText === null) return; // User cancelled

  if (newText.trim() === "") {
    alert("Task cannot be empty!");
    return;
  }

  let todos = getTodosFromStorage();
  const todo = todos.find((t) => t.id === id);

  if (todo) {
    todo.text = newText.trim();
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    loadTodos();
  }
}

// ============ Delete Todo ============
function handleDeleteTodo(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    let todos = getTodosFromStorage();
    todos = todos.filter((todo) => todo.id !== id);

    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    loadTodos();
  }
}

// ============ Get Todos from Storage ============
function getTodosFromStorage() {
  return JSON.parse(localStorage.getItem(TODOS_KEY) || "[]");
}

// ============ Utility Functions ============
// Escape HTML to prevent XSS attacks
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
