// selectors
const taskForm = document.querySelector("#taskForm");
const titleInput = document.querySelector("#title");
const descriptionInput = document.querySelector("#description");
const statusInput = document.querySelector("#status");
const addTaskBtn = document.querySelector("#addTask");
const cancelTaskBtn = document.querySelector("#cancelTask");
const searchInput = document.querySelector("#search");
const filterStatus = document.querySelector("#filterStatus");
const sortNameBtn = document.querySelector("#sortName");
const errorMessage = document.querySelector("#errorMessage");
const cancelDelete = document.querySelector("#cancelDelete");
const confirmDelete = document.querySelector("#confirmDelete");

const dummyData = [
  {
    id: 1718290000000,
    title: "Learn React",
    description: "Start learning React hooks and components.",
    status: "Done",
  },
  {
    id: 1718290000001,
    title: "Build CRUD Application",
    description: "Add filtering, sorting, and single product routing.",
    status: "In Progress",
  },
  {
    id: 1718290000002,
    title: "Apply for Jobs",
    description: "Prepare ATS resume and start applying.",
    status: "Not Started",
  },
];

let taskItems = JSON.parse(localStorage.getItem("task"));
if (!taskItems || taskItems.length === 0) {
  taskItems = dummyData;
  localStorage.setItem("task", JSON.stringify(taskItems));
}

let taskId = null;
let isEditing = false;
let editId = null;
let isSortedAZ = false;

// functions
function addTask(e) {
  e.preventDefault();
  if (!validateForm()) return;

  if (isEditing) {
    taskItems = taskItems.map((task) => {
      if (task.id === +editId) {
        return {
          ...task,
          title: titleInput.value,
          description: descriptionInput.value,
          status: statusInput.value,
        };
      }
      return task;
    });
    showNotification("success", "Task updated successfully");
    cancelEditState();
  } else {
    const task = {
      id: Date.now(),
      title: titleInput.value,
      description: descriptionInput.value,
      status: statusInput.value,
    };
    taskItems.push(task);
    showNotification("success", "Task added successfully");
    resetForm();
  }

  updateUI();
  save();
}

function updateUI() {
  let result = [...taskItems];

  const searchVal = searchInput.value.toLowerCase().trim();
  if (searchVal) {
    result = result.filter(
      (task) =>
        task.title.toLowerCase().includes(searchVal) ||
        task.description.toLowerCase().includes(searchVal),
    );
  }

  const statusVal = filterStatus.value;
  if (statusVal !== "All") {
    result = result.filter((task) => task.status === statusVal);
  }

  if (isSortedAZ) {
    result.sort((a, b) => a.title.localeCompare(b.title));
    sortNameBtn.innerHTML = `<i class="hgi hgi-stroke hgi-rounded hgi-sort-by-up-01"></i> <span>Sorted A-Z</span>`;
    sortNameBtn.classList.add("bg-zinc-200");
  } else {
    sortNameBtn.innerHTML = `<i class="hgi hgi-stroke hgi-rounded hgi-sort-by-down-01"></i> <span>Sort A-Z</span>`;
    sortNameBtn.classList.remove("bg-zinc-200");
  }

  renderTasks(result);
}

// validation form
function validateForm() {
  if (titleInput.value.trim() === "") {
    errorMessage.textContent = "Title is required";
    errorMessage.classList.remove("hidden");
    return false;
  } else if (descriptionInput.value.trim() === "") {
    errorMessage.textContent = "Description is required";
    errorMessage.classList.remove("hidden");
    return false;
  } else {
    errorMessage.classList.add("hidden");
    errorMessage.textContent = "";
    return true;
  }
}

// render tasks
function renderTasks(tasksToRender = taskItems) {
  let html = "";
  const container = document.querySelector(".tasks-container");
  container.innerHTML = "";

  if (tasksToRender.length === 0) {
    container.innerHTML = `<p class="col-span-full text-center text-zinc-500 py-8">No tasks found.</p>`;
    return;
  }

  tasksToRender.forEach((task) => {
    const statusColors = {
      "Not Started": "bg-gray-100 text-gray-600 border-gray-200",
      "In Progress": "bg-yellow-100 text-yellow-700 border-yellow-200",
      Done: "bg-green-100 text-green-700 border-green-200",
    };
    const activeColor =
      statusColors[task.status] || statusColors["Not Started"];

    html += `<div class="task-card p-4 rounded-2xl border border-zinc-300 shadow-sm hover:shadow-md duration-200 flex flex-col gap-3">
            <div class="flex items-start gap-2">
                <div class="dragIcon cursor-grab mt-1 text-zinc-400">
                    <i class="hgi hgi-stroke hgi-rounded hgi-drag-drop-vertical text-xl"></i>
                </div>
                <div class="task_details w-full overflow-hidden">
                    <h2 class="text-lg font-medium mb-1 truncate">${task.title}</h2>
                    <p class="text-sm text-zinc-500 break-words line-clamp-2">${task.description}</p>
                </div>
            </div>
            
            <div class="flex items-center justify-between mt-auto pt-2 border-t border-zinc-100">
                <span class="text-xs px-3 py-1 rounded-full border ${activeColor} font-medium">${task.status}</span>
                
                <div class="task-action flex items-center gap-2">
                    <a href="task.html?id=${task.id}" class="view w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200 duration-150 cursor-pointer">
                        <i class="hgi hgi-stroke hgi-rounded hgi-view text-sm"></i>
                    </a>
                    <div onclick="editTask('${task.id}')" class="edit w-8 h-8 flex items-center justify-center rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 duration-150 cursor-pointer">
                        <i class="hgi hgi-stroke hgi-rounded hgi-edit-01 text-sm"></i>
                    </div>
                    <div onclick="deleteTask('${task.id}')" class="delete w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-600 hover:bg-red-100 duration-150 cursor-pointer">
                        <i class="hgi hgi-stroke hgi-rounded hgi-delete-02 text-sm"></i>
                    </div>
                </div>
            </div>
        </div>`;
  });

  container.innerHTML = html;
}
updateUI();

// reset form
function resetForm() {
  titleInput.value = "";
  descriptionInput.value = "";
  statusInput.value = "Not Started";
  errorMessage.classList.add("hidden");
}

function editTask(id) {
  const taskToEdit = taskItems.find((task) => task.id === +id);
  if (!taskToEdit) return;

  isEditing = true;
  editId = id;

  titleInput.value = taskToEdit.title;
  descriptionInput.value = taskToEdit.description;
  statusInput.value = taskToEdit.status || "Not Started";

  addTaskBtn.textContent = "Update Task";
  cancelTaskBtn.classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelEditState() {
  isEditing = false;
  editId = null;
  resetForm();
  addTaskBtn.textContent = "Add Task";
  cancelTaskBtn.classList.add("hidden");
}

searchInput.addEventListener("input", updateUI);
filterStatus.addEventListener("change", updateUI);
sortNameBtn.addEventListener("click", () => {
  isSortedAZ = !isSortedAZ;
  updateUI();
});

// notification task
function showNotification(type, message) {
  switch (type) {
    case "success":
      return Toastify({
        text: message,
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        gravity: "top",
        position: "right",
        stopOnFocus: true,
        style: {
          background: "#16a34a",
          borderRadius: "10px",
        },
      }).showToast();
    case "error":
      return Toastify({
        text: message,
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        gravity: "top",
        position: "right",
        stopOnFocus: true,
        style: {
          background: "#dc2626",
          borderRadius: "10px",
        },
      }).showToast();
  }
}

// save tasks
function save() {
  localStorage.setItem("task", JSON.stringify(taskItems));
}

function deleteTask(id) {
  taskId = id;
  showPopupAction();
}

// show popup action
function showPopupAction() {
  document
    .querySelector(".popup-action")
    .classList.remove("opacity-0", "pointer-events-none");
  document
    .querySelector(".popup-container")
    .classList.remove("opacity-0", "translate-y-6");
}

// hidden popup action
function hiddenPopupAction() {
  document
    .querySelector(".popup-action")
    .classList.add("opacity-0", "pointer-events-none");
  document
    .querySelector(".popup-container")
    .classList.add("opacity-0", "translate-y-6");
  taskId = null;
}

// confirm delete task
function confirmDeleteTask() {
  taskItems = taskItems.filter((task) => task.id !== +taskId);
  updateUI();
  save();
  showNotification("success", "Task deleted successfully");
  hiddenPopupAction();

  if (isEditing && +taskId === +editId) {
    cancelEditState();
  }
}

// events
taskForm.addEventListener("submit", addTask);
cancelTaskBtn.addEventListener("click", cancelEditState);
cancelDelete.addEventListener("click", hiddenPopupAction);
confirmDelete.addEventListener("click", confirmDeleteTask);
