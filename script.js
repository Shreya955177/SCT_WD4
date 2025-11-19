const taskInput = document.getElementById("task-input");
const taskTime = document.getElementById("task-time");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const themeToggle = document.getElementById("theme-toggle");
const viewToggle = document.getElementById("view-toggle");
const calendarView = document.getElementById("calendar-view");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let calendarMode = false;

// 🌙 Theme Toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// ➕ Add Task
addBtn.addEventListener("click", () => {
  const text = taskInput.value.trim();
  const time = taskTime.value;

  if (!text) return alert("Enter a task!");

  const newTask = {
    id: Date.now(),
    text,
    time,
    completed: false,
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
  renderCalendar();

  taskInput.value = "";
  taskTime.value = "";
});

// 🎨 View Toggle
viewToggle.addEventListener("click", () => {
  calendarMode = !calendarMode;
  if (calendarMode) {
    taskList.classList.add("hidden");
    calendarView.classList.remove("hidden");
    viewToggle.textContent = "📋 Task List";
    renderCalendar();
  } else {
    taskList.classList.remove("hidden");
    calendarView.classList.add("hidden");
    viewToggle.textContent = "🗓️ Calendar View";
    renderTasks();
  }
});

// ✅ Toggle Complete
function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderTasks();
  renderCalendar();
}

// 🖋️ Edit Task
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  const newText = prompt("Edit your task:", task.text);
  if (newText !== null && newText.trim() !== "") {
    task.text = newText.trim();
    saveTasks();
    renderTasks();
    renderCalendar();
  }
}

// 🗑️ Delete Task
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
  renderCalendar();
}

// 💾 Save & Load
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// 📋 Render Task List
function renderTasks() {
  taskList.innerHTML = "";

  tasks.sort((a, b) => new Date(a.time) - new Date(b.time));

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.add("task");
    if (task.completed) li.classList.add("completed");

    const info = document.createElement("div");
    info.classList.add("task-info");
    info.innerHTML = `
      <span>${task.text}</span>
      <span class="task-time">${task.time ? new Date(task.time).toLocaleString() : ""}</span>
    `;

    const buttons = document.createElement("div");
    buttons.classList.add("task-buttons");
    buttons.innerHTML = `
      <button onclick="toggleTask(${task.id})">✅</button>
      <button onclick="editTask(${task.id})">✏️</button>
      <button onclick="deleteTask(${task.id})">🗑️</button>
    `;

    li.append(info, buttons);
    taskList.appendChild(li);
  });
}

// 🗓️ Render Calendar
function renderCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  calendarView.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    calendarView.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const cell = document.createElement("div");
    cell.textContent = d;

    const hasTask = tasks.some(
      (t) => new Date(t.time).getDate() === d && new Date(t.time).getMonth() === month
    );

    if (hasTask) cell.classList.add("has-task");

    cell.addEventListener("click", () => showTasksForDate(date));
    calendarView.appendChild(cell);
  }
}

// 📆 Show Tasks for a Selected Day
function showTasksForDate(date) {
  const selected = tasks.filter(
    (t) =>
      new Date(t.time).getDate() === date.getDate() &&
      new Date(t.time).getMonth() === date.getMonth()
  );

  let message = `Tasks for ${date.toDateString()}:\n`;
  message += selected.length
    ? selected.map((t) => `• ${t.text}`).join("\n")
    : "No tasks for this day.";
  alert(message);
}

// 🔔 Reminder Notification
setInterval(() => {
  const now = new Date();
  tasks.forEach((task) => {
    if (!task.time || task.completed) return;
    const taskTime = new Date(task.time);
    const diff = taskTime - now;

    if (diff > 0 && diff < 60000) {
      if (Notification.permission === "granted") {
        new Notification("⏰ Reminder", { body: task.text });
      }
    }
  });
}, 30000);

if (Notification.permission !== "granted") Notification.requestPermission();

renderTasks();
