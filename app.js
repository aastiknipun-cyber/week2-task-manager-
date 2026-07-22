class TaskManager {
  constructor() {
    this.tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    this.currentFilter = "all";

    this.init();
  }

  init() {
    this.renderTasks();
    this.setupEvents();
  }

  setupEvents() {
    const form = document.getElementById("taskForm");

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const input = document.getElementById("taskInput");
      const text = input.value.trim();

      if (!text) return;

      this.addTask(text);
      input.value = "";
    });

    // Filters
    document.querySelectorAll(".filters button").forEach(btn => {
      btn.addEventListener("click", () => {
        this.currentFilter = btn.dataset.filter;
        this.renderTasks();
      });
    });

    // Dark Mode
    document.getElementById("themeToggle").addEventListener("click", () => {
      document.body.classList.toggle("dark");
    });

    // Clear Completed
    document.getElementById("clearCompleted").addEventListener("click", () => {
      this.tasks = this.tasks.filter(task => !task.completed);
      this.saveTasks();
      this.renderTasks();
    });

    // Keyboard shortcut
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("taskInput").value = "";
      }
    });
  }

  addTask(text) {
    const task = {
      id: Date.now(),
      text: text,
      completed: false
    };

    this.tasks.push(task);
    this.saveTasks();
    this.renderTasks();
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(task => task.id !== id);
    this.saveTasks();
    this.renderTasks();
  }

  toggleTask(id) {
    this.tasks = this.tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );

    this.saveTasks();
    this.renderTasks();
  }

  editTask(id, newText) {
    this.tasks = this.tasks.map(task =>
      task.id === id ? { ...task, text: newText } : task
    );

    this.saveTasks();
    this.renderTasks();
  }

  startEdit(id, element) {
    const newText = prompt("Edit your task:", element.innerText);

    if (newText !== null && newText.trim() !== "") {
      this.editTask(id, newText.trim());
    }
  }

  saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks));
  }

  getFilteredTasks() {
    if (this.currentFilter === "active") {
      return this.tasks.filter(t => !t.completed);
    }
    if (this.currentFilter === "completed") {
      return this.tasks.filter(t => t.completed);
    }
    return this.tasks;
  }

  renderTasks() {
    const list = document.getElementById("taskList");
    const tasks = this.getFilteredTasks();

    list.innerHTML = tasks.map(task => `
      <li>
        <input type="checkbox"
          ${task.completed ? "checked" : ""}
          onchange="taskManager.toggleTask(${task.id})">

        <span ondblclick="taskManager.startEdit(${task.id}, this)"
          style="text-decoration:${task.completed ? "line-through" : "none"}">
          ${task.text}
        </span>

        <button onclick="taskManager.deleteTask(${task.id})">X</button>
      </li>
    `).join("");

    this.updateStats();
  }

  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("activeTasks").textContent = total - completed;
  }
}

const taskManager = new TaskManager();