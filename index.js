// Task Data
let tasks = [];
let editTaskId = null;

// Elements
const taskModal = document.getElementById('taskModal');
const addTaskBtn = document.getElementById('addTaskBtn');
const closeModal = document.getElementById('closeModal');
const taskForm = document.getElementById('taskForm');
const modalTitle = document.getElementById('modalTitle');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescInput = document.getElementById('taskDesc');
const taskImageInput = document.getElementById('taskImage');
const taskPriorityInput = document.getElementById('taskPriority');
const taskStatusInput = document.getElementById('taskStatus');
const taskDueInput = document.getElementById('taskDue');
const board = document.getElementById('board');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');
const searchInput = document.getElementById('searchInput');
const toastContainer = document.getElementById('toastContainer');
const darkModeToggle = document.getElementById('darkModeToggle');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const highPriorityEl = document.getElementById('highPriorityTasks');
const cardTotalTasks = document.getElementById('cardTotalTasks');
const cardCompletedTasks = document.getElementById('cardCompletedTasks');
const cardHighPriorityTasks = document.getElementById('cardHighPriorityTasks');

// Show modal
addTaskBtn.addEventListener('click', () => {
    modalTitle.textContent = "Add Task";
    taskForm.reset();
    taskStatusInput.value = "todo";
    taskPriorityInput.value = "medium";
    editTaskId = null;
    taskModal.classList.remove('hidden');
});

// Close modal
closeModal.addEventListener('click', () => taskModal.classList.add('hidden'));

// Dark Mode Toggle
darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('bg-gray-900');
    document.body.classList.toggle('text-white');
});

// Task Form Submit
taskForm.addEventListener('submit', async e => {
    e.preventDefault();
    const newTask = {
        id: editTaskId || Date.now(),
        title: taskTitleInput.value,
        desc: taskDescInput.value,
        image: taskImageInput.value || 'https://via.placeholder.com/150',
        priority: taskPriorityInput.value,
        status: taskStatusInput.value,
        dueDate: taskDueInput.value || null,
        createdAt: new Date().toLocaleString()
    };
    if(editTaskId){
        tasks = tasks.map(t => t.id === editTaskId ? newTask : t);
        showToast("Task Updated");
    } else {
        tasks.push(newTask);
        showToast("Task Added");
    }
    await updateServer(tasks);
    taskModal.classList.add('hidden');
    renderTasks();
});

// Simulate async server update
async function updateServer(data){
    return new Promise(resolve => setTimeout(resolve, 200));
}

// Render tasks
function renderTasks(){
    const columns = document.querySelectorAll('.task-column');
    columns.forEach(col => col.innerHTML='');

    let filteredTasks = [...tasks];
    const status = statusFilter.value;
    const priority = priorityFilter.value;
    const search = searchInput.value.toLowerCase();

    if(status !== 'all') filteredTasks = filteredTasks.filter(t => t.status === status);
    if(priority !== 'all') filteredTasks = filteredTasks.filter(t => t.priority === priority);
    if(search) filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(search) || t.desc.toLowerCase().includes(search));

    filteredTasks.forEach(task => {
        const col = document.querySelector(`.task-column[data-status="${task.status}"]`);
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.draggable = true;
        taskCard.innerHTML = `
            <img src="${task.image}" alt="${task.title}" class="rounded mb-1">
            <h4 class="font-bold">${task.title}</h4>
            <p>${task.desc}</p>
            <small>Priority: <span class="${getPriorityClass(task.priority)}">${task.priority}</span> | Status: ${task.status} | Due: ${task.dueDate || 'N/A'}</small>
            <div class="mt-1 flex gap-1">
                <button class="edit-btn bg-[#588157] text-white px-2 py-1 rounded hover:bg-[#344e41]">Edit</button>
                <button class="delete-btn bg-[#344e41] text-white px-2 py-1 rounded hover:bg-[#588157]">Delete</button>
            </div>
        `;

        // Edit task
        taskCard.querySelector('.edit-btn').addEventListener('click', () => {
            modalTitle.textContent = "Edit Task";
            taskTitleInput.value = task.title;
            taskDescInput.value = task.desc;
            taskImageInput.value = task.image;
            taskPriorityInput.value = task.priority;
            taskStatusInput.value = task.status;
            taskDueInput.value = task.dueDate;
            editTaskId = task.id;
            taskModal.classList.remove('hidden');
        });

        // Delete task
        taskCard.querySelector('.delete-btn').addEventListener('click', async () => {
            tasks = tasks.filter(t => t.id !== task.id);
            showToast("Task Deleted");
            await updateServer(tasks);
            renderTasks();
        });

        // Drag events
        taskCard.addEventListener('dragstart', e => {
            e.dataTransfer.setData('text/plain', task.id);
            taskCard.classList.add('dragging');
        });
        taskCard.addEventListener('dragend', e => {
            taskCard.classList.remove('dragging');
        });

        col.appendChild(taskCard);
    });

    updateStats();
}

// Drag & Drop Columns
document.querySelectorAll('.task-column').forEach(col => {
    col.addEventListener('dragover', e => e.preventDefault());
    col.addEventListener('drop', async e => {
        const taskId = Number(e.dataTransfer.getData('text/plain'));
        const task = tasks.find(t => t.id === taskId);
        task.status = col.dataset.status;
        await updateServer(tasks);
        showToast(`Moved to ${task.status}`);
        renderTasks();
    });
});

// Filters & Search
[statusFilter, priorityFilter, searchInput].forEach(el => el.addEventListener('input', renderTasks));

// Toast notifications
function showToast(message){
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

// Priority badge classes
function getPriorityClass(priority){
    switch(priority){
        case 'low': return 'text-green-700 font-bold';
        case 'medium': return 'text-yellow-700 font-bold';
        case 'high': return 'text-red-700 font-bold';
        default: return '';
    }
}

// Update Dashboard Stats
function updateStats(){
    totalTasksEl.textContent = tasks.length;
    completedTasksEl.textContent = tasks.filter(t => t.status === 'completed').length;
    pendingTasksEl.textContent = tasks.filter(t => t.status !== 'completed').length;
    highPriorityEl.textContent = tasks.filter(t => t.priority === 'high').length;

    cardTotalTasks.textContent = tasks.length;
    cardCompletedTasks.textContent = tasks.filter(t => t.status === 'completed').length;
    cardHighPriorityTasks.textContent = tasks.filter(t => t.priority === 'high').length;
}

// Initial render
renderTasks();
