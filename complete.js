// Completed Tasks Page - JavaScript File
// ======================================

// ============ DOM Elements ============
const completedList = document.getElementById("completedList");
const emptyState = document.getElementById("emptyState");
const completedCount = document.getElementById("completedCount");

// ============ Local Storage Keys ============
const TODOS_KEY = "todos";
const COMPLETED_TODOS_KEY = "completedTodos";

// ============ Initialize App ============
document.addEventListener("DOMContentLoaded", () => {
  loadCompletedTodos();
});

// ============ Load Completed Todos ============
function loadCompletedTodos() {
  const completedTodos = getCompletedTodosFromStorage();

  // Update count
  updateCompletedCount(completedTodos.length);

  // Clear the list
  completedList.innerHTML = "";

  if (completedTodos.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  // Display each completed todo in reverse order (newest first)
  completedTodos.reverse().forEach((todo) => {
    const li = createCompletedTodoElement(todo);
    completedList.appendChild(li);
  });
}

// ============ Create Completed Todo Element ============
function createCompletedTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "completed-item";
  li.dataset.id = todo.id;

  li.innerHTML = `
    <div class="checkmark">✓</div>
    <p>${escapeHtml(todo.text)}</p>
    <span class="date">Completed on ${todo.completedAt || "unknown date"}</span>
    <div class="actions">
      <button class="restore" data-id="${todo.id}">Restore</button>
      <button class="delete" data-id="${todo.id}">Delete</button>
    </div>
  `;

  // Add event listeners to buttons
  const restoreBtn = li.querySelector(".restore");
  const deleteBtn = li.querySelector(".delete");

  restoreBtn.addEventListener("click", () =>
    handleRestoreTodo(todo.id, todo.text)
  );
  deleteBtn.addEventListener("click", () => handleDeleteCompletedTodo(todo.id));

  return li;
}

// ============ Restore Todo ============
function handleRestoreTodo(id, taskText) {
  if (confirm(`Restore task: "${taskText}"?`)) {
    let completedTodos = getCompletedTodosFromStorage();
    let todos = JSON.parse(localStorage.getItem(TODOS_KEY) || "[]");

    // Find the completed todo
    const completedIndex = completedTodos.findIndex((todo) => todo.id === id);

    if (completedIndex !== -1) {
      const restoredTodo = completedTodos[completedIndex];
      restoredTodo.completed = false;

      // Move back to active todos
      todos.push(restoredTodo);
      completedTodos.splice(completedIndex, 1);

      // Update localStorage
      localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
      localStorage.setItem(COMPLETED_TODOS_KEY, JSON.stringify(completedTodos));

      loadCompletedTodos();
    }
  }
}

// ============ Delete Completed Todo ============
function handleDeleteCompletedTodo(id) {
  if (
    confirm("Are you sure you want to permanently delete this completed task?")
  ) {
    let completedTodos = getCompletedTodosFromStorage();
    completedTodos = completedTodos.filter((todo) => todo.id !== id);

    localStorage.setItem(COMPLETED_TODOS_KEY, JSON.stringify(completedTodos));
    loadCompletedTodos();
  }
}

// ============ Update Completed Count ============
function updateCompletedCount(count) {
  const taskWord = count === 1 ? "task" : "tasks";
  completedCount.textContent = `${count} ${taskWord} completed`;
}

// ============ Get Completed Todos from Storage ============
function getCompletedTodosFromStorage() {
  return JSON.parse(localStorage.getItem(COMPLETED_TODOS_KEY) || "[]");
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
