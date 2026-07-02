document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const taskId = urlParams.get("id");
  const container = document.querySelector("#taskDetails");

  const taskItems = JSON.parse(localStorage.getItem("task")) || [];

  const task = taskItems.find((t) => t.id === +taskId);

  if (!task) {
    container.innerHTML = `
            <div class="text-center py-10">
                <i class="hgi hgi-stroke hgi-rounded hgi-alert-circle text-4xl text-red-400 mb-4 inline-block"></i>
                <h2 class="text-2xl font-semibold mb-2">Task Not Found</h2>
                <p class="text-zinc-500">The task you are looking for does not exist or has been deleted.</p>
            </div>
        `;
    return;
  }

  const statusColors = {
    "Not Started": "bg-gray-100 text-gray-600 border-gray-200",
    "In Progress": "bg-yellow-100 text-yellow-700 border-yellow-200",
    Done: "bg-green-100 text-green-700 border-green-200",
  };
  const activeColor = statusColors[task.status] || statusColors["Not Started"];
  const dateStr = new Date(task.id).toLocaleString();

  container.innerHTML = `
        <div class="flex items-center justify-between mb-6 pb-6 border-b border-zinc-100">
            <span class="text-sm px-4 py-1.5 rounded-full border ${activeColor} font-medium inline-block">
                ${task.status}
            </span>
            <span class="text-sm text-zinc-400 flex items-center gap-1">
                <i class="hgi hgi-stroke hgi-rounded hgi-calendar-03"></i> ${dateStr}
            </span>
        </div>
        
        <h1 class="text-3xl font-bold mb-4 text-zinc-800">${task.title}</h1>
        
        <div class="bg-zinc-50 p-6 rounded-2xl border border-zinc-100">
            <h3 class="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">Description</h3>
            <p class="text-zinc-700 leading-relaxed whitespace-pre-wrap">${task.description}</p>
        </div>
    `;
});
