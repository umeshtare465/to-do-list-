// Remaining Tasks Page - JavaScript File
// ======================================

// ============ DOM Elements ============
const remainingList = document.getElementById("remainingList");
const emptyState = document.getElementById("emptyState");
const remainingCount = document.getElementById("remainingCount");

// ============ Local Storage Keys ============
const TODOS_KEY = "todos";
const COMPLETED_TODOS_KEY = "completedTodos";

// ============ Initialize App ============
document.addEventListener("DOMContentLoaded", () => {
  loadRemainingTodos();
});

// ============ Load Remaining Todos ============
function loadRemainingTodos() {
  const remainingTodos = getRemainingTodosFromStorage();

  // Update count
  updateRemainingCount(remainingTodos.length);

  // Clear the list
  remainingList.innerHTML = "";

  if (remainingTodos.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  // Display each remaining todo
  remainingTodos.forEach((todo) => {
    const li = createRemainingTodoElement(todo);
    remainingList.appendChild(li);
  });
}

// ============ Create Remaining Todo Element ============
function createRemainingTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "remaining-item";
  li.dataset.id = todo.id;

  // Determine priority level (high, medium, low)
  const priority = getPriorityLevel(todo);

  li.innerHTML = `
    <div class="priority ${priority}">!</div>
    <p>${escapeHtml(todo.text)}</p>
    <span class="deadline">Due: ${todo.dueDate || "No due date"}</span>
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

// ============ Get Priority Level ============
function getPriorityLevel(todo) {
  // Determine priority based on creation date
  const createdDate = new Date(todo.createdAt);
  const now = new Date();
  const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));

  if (daysOld >= 3) return "high";
  if (daysOld >= 1) return "medium";
  return "low";
}

// ============ Complete Todo ============
function handleCompleteTodo(id) {
  let todos = getRemainingTodosFromStorage();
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

    loadRemainingTodos();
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

  let todos = getRemainingTodosFromStorage();
  const todo = todos.find((t) => t.id === id);

  if (todo) {
    todo.text = newText.trim();
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    loadRemainingTodos();
  }
}

// ============ Delete Todo ============
function handleDeleteTodo(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    let todos = getRemainingTodosFromStorage();
    todos = todos.filter((todo) => todo.id !== id);

    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    loadRemainingTodos();
  }
}

// ============ Update Remaining Count ============
function updateRemainingCount(count) {
  const taskWord = count === 1 ? "task" : "tasks";
  remainingCount.textContent = `${count} ${taskWord} remaining`;
}

// ============ Get Remaining Todos from Storage ============
function getRemainingTodosFromStorage() {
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
