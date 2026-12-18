
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

// Application state
let tasks = [];
let currentFilter = "all";

// Save tasks to LocalStorage
function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks from LocalStorage
function load() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks.filter(task =>
                    task &&
                    typeof task.id === "number" &&
                    typeof task.text === "string" &&
                    typeof task.done === "boolean"
                );
            }
        }
    } catch (error) {
        tasks = [];
        localStorage.removeItem("tasks");
    }
}

// Display tasks
function render() {
    taskList.textContent = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.done;
        if (currentFilter === "done") return task.done;
        return true;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.done) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.dataset.id = task.id;
        checkbox.setAttribute("aria-label", "Complete task");

        const span = document.createElement("span");
        span.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = task.id;
        deleteButton.type = "button";

        li.append(checkbox, span, deleteButton);
        taskList.appendChild(li);
    });

    const remaining = tasks.filter(task => !task.done).length;
    taskCounter.textContent = `${remaining} task(s) remaining`;
}

// Add a task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        taskInput.focus();
        return;
    }

    tasks.push({
        id: Date.now() + Math.random(),
        text: text,
        done: false
    });

    save();
    render();

    taskInput.value = "";
    taskInput.focus();
});

// Complete or delete tasks using event delegation
taskList.addEventListener("click", function(event) {
    const id = Number(event.target.dataset.id);

    if (!id) return;

    if (event.target.matches("input[type='checkbox']")) {
        const task = tasks.find(task => task.id === id);

        if (task) {
            task.done = event.target.checked;
        }
    }

    if (event.target.matches(".delete-btn")) {
        tasks = tasks.filter(task => task.id !== id);
    }

    save();
    render();
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        render();
    });
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    save();
    render();
});

// Start application
load();
render();
