// File: js/app.js
// Student: Hamza Hbisheh (12428986)
// This file is intentionally incomplete.
// Your task is to implement the required behaviour using JavaScript and the Fetch API.

/*
  API ENDPOINTS (already implemented on the server):

  Base URL:
    http://portal.almasar101.com/assignment/api

  1) Add task  (POST)
     add.php?stdid=STUDENT_ID&key=API_KEY
     Body (JSON): { "title": "Task title" }
     Returns JSON with the added task.

  2) Get tasks (GET)
     get.php?stdid=STUDENT_ID&key=API_KEY
     - If "id" is omitted: returns all tasks for this student.
     - If "id=NUMBER" is provided: returns one task.

  3) Delete task (GET or DELETE)
     delete.php?stdid=STUDENT_ID&key=API_KEY&id=TASK_ID
     Deletes the task with that ID for the given student.
*/

// Configuration for this student (do not change STUDENT_ID value)
const STUDENT_ID = "12428986";
const API_KEY = "nYs43u5f1oGK9";

const API_BASE = "https://portal.almasar101.com/assignment/api";

// Grab elements from the DOM
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const statusDiv = document.getElementById("status");
const list = document.getElementById("task-list");

/**
 * Helper to update status message.
 * You can use this in your code.
 */
function setStatus(message, isError = false) {
  if (!statusDiv) return;
  statusDiv.textContent = message || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666666";
}

/**
 * Load all tasks on page load
 */
async function loadTasks() {
  try {
    setStatus("Loading tasks...");
    const url = `${API_BASE}/get.php?stdid=${encodeURIComponent(STUDENT_ID)}&key=${encodeURIComponent(API_KEY)}`;

    const response = await fetch(url, {
      method: "GET"
    });
    

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to load tasks: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();

    
    // Clear existing tasks
    list.innerHTML = "";
    
    // Check if tasks array exists and has items
    if (data.tasks && Array.isArray(data.tasks)) {
      if (data.tasks.length === 0) {
        setStatus("No tasks found. Add your first task!");
      } else {
        data.tasks.forEach(task => {
          appendTaskToList(task);
        });
        setStatus(`Loaded ${data.tasks.length} task(s)`);
      }
    } else {
      setStatus("No tasks found. Add your first task!");
    }
  } catch (err) {
    setStatus(err.message, true);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  loadTasks();
});

/**
 * Handle form submission to add a new task
 */
if (form) {
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const title = input.value.trim();
    
    if (!title) {
      setStatus("Please enter a task title", true);
      return;
    }
    
    try {
      setStatus("Adding task...");
      const url = `${API_BASE}/add.php?stdid=${encodeURIComponent(STUDENT_ID)}&key=${encodeURIComponent(API_KEY)}`;
      
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify({ title })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to add task: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        appendTaskToList(data.task);
        input.value = "";
        setStatus("Task added successfully!");
      } else {
        throw new Error(data.message || "Failed to add task");
      }
    } catch (err) {
      console.error("Error adding task:", err);
      setStatus(err.message || "Failed to add task", true);
    }
  });
}

/**
 * Append a task to the task list
 */
function appendTaskToList(task) {
  if (!list) return;
  
  const li = document.createElement("li");
  li.className = "task-item";
  
  const titleSpan = document.createElement("span");
  titleSpan.className = "task-title";
  titleSpan.textContent = task.title || "";
  
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";
  
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "task-delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteTask(task.id, li));
  
  actionsDiv.appendChild(deleteBtn);
  li.appendChild(titleSpan);
  li.appendChild(actionsDiv);
  
  list.appendChild(li);
}

/**
 * Delete a task
 */
async function deleteTask(id, liElement) {
  if (!confirm("Delete this task?")) {
    return;
  }
  
  try {
    setStatus("Deleting task...");
    const url = `${API_BASE}/delete.php?stdid=${encodeURIComponent(STUDENT_ID)}&key=${encodeURIComponent(API_KEY)}&id=${encodeURIComponent(id)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to delete task: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success || response.ok) {
      if (liElement && liElement.parentNode) {
        liElement.remove();
        setStatus("Task deleted successfully!");
      }
    } else {
      throw new Error(data.message || "Failed to delete task");
    }
  } catch (err) {
    console.error("Error deleting task:", err);
    setStatus(err.message || "Failed to delete task", true);
  }
}