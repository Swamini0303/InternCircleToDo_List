
"use strict";

// Select HTML elements
const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const filter = document.getElementById("filter");
const clearCompleted = document.getElementById("clearCompleted");

// Application data
let tasks = loadTasks();


// Load tasks from LocalStorage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(function(task) {
            return task &&
                typeof task.id === "number" &&
                typeof task.text === "string" &&
                typeof task.done === "boolean";
        });

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}


// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Display tasks on the webpage
function renderTasks() {

    list.replaceChildren();

    let filteredTasks = tasks;

    if (filter.value === "active") {
        filteredTasks = tasks.filter(task => !task.done);
    }

    if (filter.value === "done") {
        filteredTasks = tasks.filter(task => task.done);
    }

    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        li.dataset.id = task.id;

        if (task.done) {
            li.classList.add("done");
        }

        // Create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.dataset.action = "toggle";

        // Create task text
        const span = document.createElement("span");

        span.textContent = task.text;

        // Create delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";

        li.append(checkbox, span, deleteButton);

        list.appendChild(li);
    });

    // Update remaining task count
    const remaining = tasks.filter(function(task) {
        return !task.done;
    }).length;

    count.textContent =
        remaining + (remaining === 1
            ? " task remaining"
            : " tasks remaining");
}


// Add a new task
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = input.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        done: false
    };

    tasks.push(newTask);

    input.value = "";

    saveTasks();
    renderTasks();
});


// Complete or delete tasks using event delegation
list.addEventListener("click", function(event) {

    const actionButton = event.target.closest(
        "button[data-action='delete']"
    );

    if (!actionButton || !list.contains(actionButton)) {
        return;
    }

    const li = actionButton.closest("li");
    const taskId = Number(li.dataset.id);

    tasks = tasks.filter(function(task) {
        return task.id !== taskId;
    });

    saveTasks();
    renderTasks();
});


// Mark task as completed or active
list.addEventListener("change", function(event) {

    if (event.target.dataset.action !== "toggle") {
        return;
    }

    const li = event.target.closest("li");
    const taskId = Number(li.dataset.id);

    const selectedTask = tasks.find(function(task) {
        return task.id === taskId;
    });

    if (selectedTask) {
        selectedTask.done = event.target.checked;
    }

    saveTasks();
    renderTasks();
});


// Filter tasks
filter.addEventListener("change", function() {
    renderTasks();
});


// Clear completed tasks
clearCompleted.addEventListener("click", function() {

    tasks = tasks.filter(function(task) {
        return !task.done;
    });

    saveTasks();
    renderTasks();
});


// Display saved tasks when page opens
renderTasks();
