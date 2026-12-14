const openTaskDialogButton = document.querySelector("#open-task-dialog");
const taskDialog = document.querySelector("#task-dialog");
const closeTaskDialogButton = document.querySelector("#close-task-dialog");
const cancelTaskDialogButton = document.querySelector("#cancel-task-dialog");
const taskForm = document.querySelector("#task-form");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector(".task-count");
const heroTaskCount = document.querySelector(".hero-copy strong");
const dialogEyebrow = document.querySelector("#dialog-eyebrow");
const dialogTitle = document.querySelector("#dialog-title");
const saveTaskButton = document.querySelector("#save-task-button");
const saveTaskLabel = document.querySelector("#save-task-label");

let editingTask = null;

openTaskDialogButton.addEventListener("click", () => {
  setDialogMode("add");
  taskDialog.showModal();
});

closeTaskDialogButton.addEventListener("click", () => {
  taskDialog.close();
});

cancelTaskDialogButton.addEventListener("click", () => {
  taskDialog.close();
});

taskDialog.addEventListener("click", (event) => {
  if (event.target === taskDialog) {
    taskDialog.close();
  }
});

taskDialog.addEventListener("close", () => {
  taskForm.reset();
  editingTask = null;
  setDialogMode("add");
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(taskForm);
  const title = formData.get("title").trim();
  const description = formData.get("description").trim();
  const dateValue = formData.get("date");

  if (!title) {
    return;
  }

  if (editingTask) {
    updateTaskCard(editingTask, title, description, dateValue);
  } else {
    taskList.querySelector(".empty-state")?.remove();
    taskList.append(createTaskCard(title, description, dateValue));
  }

  updateTaskCount();
  taskDialog.close();
});

taskList.addEventListener("click", (event) => {
  const checkbox = event.target.closest(".checkbox");
  const editButton = event.target.closest(".edit-button");
  const deleteButton = event.target.closest(".delete-button");

  if (checkbox) {
    toggleTaskCompletion(checkbox.closest(".task-card"));
    return;
  }

  if (editButton) {
    openEditDialog(editButton.closest(".task-card"));
  }

  if (deleteButton) {
    deleteButton.closest(".task-card").remove();
    updateTaskCount();
    showEmptyStateIfNeeded();
  }
});

function createTaskCard(title, description, dateValue) {
  const taskCard = document.createElement("article");
  taskCard.className = "task-card";
  taskCard.dataset.title = title;
  taskCard.dataset.description = description;
  taskCard.dataset.date = dateValue;
  taskCard.dataset.originalDateText = formatDate(dateValue);
  taskCard.dataset.completed = "false";
  taskCard.innerHTML = `
    <div class="card-top">
      <button class="checkbox" type="button" aria-label="Mark task complete"></button>
    </div>
    <div class="card-copy">
      <h3></h3>
      <p></p>
    </div>
    <div class="card-footer">
      <span class="date">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v14H4V6a1 1 0 011-1z" />
        </svg>
        <span class="date-text"></span>
      </span>
      <div class="card-actions">
        <button class="action-button edit-button" type="button" aria-label="Edit task">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16v4zM13.5 6.5l4 4" /></svg>
          <span>Edit</span>
        </button>
        <button class="action-button delete-button" type="button" aria-label="Delete task">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" /></svg>
          <span>Delete</span>
        </button>
      </div>
    </div>
  `;

  taskCard.querySelector("h3").textContent = title;
  taskCard.querySelector(".card-copy p").textContent =
    description || "No description added.";
  taskCard.querySelector(".date-text").textContent = formatDate(dateValue);

  return taskCard;
}

function updateTaskCard(taskCard, title, description, dateValue) {
  taskCard.dataset.title = title;
  taskCard.dataset.description = description;
  taskCard.dataset.date = dateValue;
  taskCard.dataset.originalDateText = formatDate(dateValue);
  taskCard.querySelector("h3").textContent = title;
  taskCard.querySelector(".card-copy p").textContent =
    description || "No description added.";
  taskCard.querySelector(".date-text").textContent = formatDate(dateValue);
}

function toggleTaskCompletion(taskCard) {
  const checkbox = taskCard.querySelector(".checkbox");
  const dateText = taskCard.querySelector(".date-text");
  const isCompleted = taskCard.dataset.completed !== "true";

  taskCard.dataset.completed = String(isCompleted);
  taskCard.classList.toggle("completed", isCompleted);
  checkbox.classList.toggle("checked", isCompleted);
  checkbox.setAttribute(
    "aria-label",
    isCompleted ? "Mark task incomplete" : "Mark task complete",
  );

  if (isCompleted) {
    checkbox.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12l4 4 8-9" /></svg>';
    dateText.textContent = "Completed today";
  } else {
    checkbox.innerHTML = "";
    dateText.textContent =
      taskCard.dataset.originalDateText || "No due date";
  }
}

function openEditDialog(taskCard) {
  editingTask = taskCard;
  setDialogMode("edit");
  taskForm.elements.title.value = taskCard.dataset.title;
  taskForm.elements.description.value = taskCard.dataset.description;
  taskForm.elements.date.value = taskCard.dataset.date;
  taskDialog.showModal();
}

function setDialogMode(mode) {
  const isEditing = mode === "edit";

  dialogEyebrow.textContent = isEditing ? "Update a task" : "Create a task";
  dialogTitle.textContent = isEditing ? "Edit task" : "Add a new task";
  saveTaskLabel.textContent = isEditing ? "Save changes" : "Add task";
  saveTaskButton.querySelector("span").textContent = isEditing ? "✓" : "+";
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "No due date";
  }

  const date = new Date(`${dateValue}T00:00:00`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function updateTaskCount() {
  const count = taskList.querySelectorAll(".task-card").length;
  const label = count === 1 ? "task" : "tasks";

  taskCount.textContent = `${count} ${label}`;
  heroTaskCount.textContent = `${count} ${label}`;
}

function showEmptyStateIfNeeded() {
  if (taskList.querySelector(".task-card")) {
    return;
  }

  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";
  emptyState.setAttribute("aria-label", "No tasks");
  emptyState.innerHTML = `
    <span class="empty-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M8 5h11M8 12h11M8 19h11M3.5 5h.01M3.5 12h.01M3.5 19h.01" /></svg>
    </span>
    <h3>No tasks yet</h3>
    <p>Add your first task to start planning your day.</p>
  `;
  taskList.append(emptyState);
}
