import { resetTaskFormUI, changeIcon } from "./ui.js";

const SECONDS_IN_MINUTE = 60;
const FOCUS_TIMER_TICK_MS = 1000;

let tasksArray = JSON.parse(localStorage.getItem("tasks")) || [];

let selectedPriority = null;
let selectedPriorityColor = null;
let selectedDuration = null;
let currentEditTaskId = null;
let currentFocusTaskId = null;
let currentFocusInterval = null;
let currentTaskName = null;
let focusOnTick = null;
let focusOnFinish = null;
let endTime = null;
let remainingTime = null;
let isRunning = false;

export function saveTask(taskName, parsedDuration, parsedPriority, parsedPriorityColor) {
    
    if (parsedDuration !== undefined) selectedDuration = parsedDuration;
    if (parsedPriority !== undefined) selectedPriority = parsedPriority;
    if (parsedPriorityColor !== undefined) selectedPriorityColor = parsedPriorityColor;

    const shouldEdit = currentEditTaskId !== null;

    if (shouldEdit){

        tasksArray = tasksArray.map(task => {
            if (task.id === currentEditTaskId){
                return {
                    ...task,
                    taskName: taskName,
                    priority: selectedPriority,
                    priorityColor: selectedPriorityColor,
                    duration: selectedDuration
                }
            }
            return task;
        });
        console.log("Changes made");

    } else {

        const newTask = {
            id: "task-" + Date.now(),
            taskName: taskName,
            priority: selectedPriority,
            priorityColor: selectedPriorityColor,
            duration: selectedDuration,
            isComplete: false,
            createdAt: new Date().toISOString()
        }
        tasksArray.push(newTask);

        console.log("The new task: ", newTask);
    }

    localStorage.setItem("tasks", JSON.stringify(tasksArray));
    
    resetTaskFormUI();
    resetTaskState();
   
    return tasksArray;
}

export function resetTaskState() {
    currentEditTaskId = null;
    selectedDuration = null;
    selectedPriority = null;
    selectedPriorityColor = null;
    const modalTitle = document.querySelector("#modal h2");
    if (modalTitle) modalTitle.textContent = "Enter a new task";
}

export function removeTask(id){

    if (!tasksArray){
        console.log("There is no task with such id to delete!");
        return;
    }

    tasksArray = tasksArray.filter((obj) => obj.id !== id);

    localStorage.setItem("tasks", JSON.stringify(tasksArray));

    return tasksArray;

}

export function checkTask(id){

    if (!tasksArray)
        return;

    tasksArray = tasksArray.map((element) => {
        if (element.id === id){
            return {...element, isComplete: !element.isComplete}
        }
        return element;
    });

    localStorage.setItem("tasks", JSON.stringify(tasksArray));
    return tasksArray;
    
}

export function editTask(taskId){

    const taskToEdit = tasksArray.find(task => task.id === taskId);

    if (!taskToEdit){
        alert("There is no task to edit!");
        return;
    }

    currentEditTaskId = taskId;

    document.querySelector("#modal h2").textContent = "Edit task";
    document.getElementById("task-name").value = taskToEdit.taskName;
    selectedDuration = taskToEdit.duration || null;
    selectedPriority = taskToEdit.priority || null;
    selectedPriorityColor = taskToEdit.priorityClass || null;

}

export function loadTasksFromLocalStorage() {

    try {

        const container = document.getElementById("task-list");

        if (tasksArray === null){
            container.innerHTML = `
              <div class="empty-list">
                    <p>No tasks registered yet! Click the button above to add one!</p>
                </div>
            `
            return;
        }
       
        return tasksArray;

    } catch (error) {
        console.error("There was an error while finding for saved tasks: ", error);
    }
}

export function startFocusMode(taskId, onStart, onTick, onFinish) {

    console.log("Start focusing...");

    const task = tasksArray.find(task => task.id === taskId);

    if (!task){
        alert("There is no task!");
        return false;
    }

    if (!task.duration || task.duration <= 0){
        return false;
    }

    currentFocusTaskId = taskId;
    focusOnTick = onTick;
    focusOnFinish = onFinish;
    currentTaskName = task.taskName;
    isRunning = true;
    
    let durationInMiliseconds = Number(task.duration) * SECONDS_IN_MINUTE * 1000;
    endTime = Date.now() + durationInMiliseconds;

    if (onStart) onStart(currentTaskName, Number(task.duration) * SECONDS_IN_MINUTE);

    if (currentFocusInterval) clearInterval(currentFocusInterval);

    runFocusInterval(currentTaskName);

    return true;
};

export function stopFocusMode() {
    if (currentFocusInterval) {
        clearInterval(currentFocusInterval);
        isRunning = false;
        currentFocusInterval = null;
        focusOnFinish = null;
        focusOnTick = null;
        isRunning = false;
        changeIcon(isRunning);
    }
}

export function finishFocusMode() {
    stopFocusMode();
    const updatedTasks = checkTask(currentFocusTaskId);
    currentFocusTaskId = null;
    return updatedTasks;
}

export function updateTasksArray(newTasks) {
    if (newTasks) {
        tasksArray = newTasks;
    }
}

function runFocusInterval(name){

    currentFocusInterval = setInterval(() => {
        const msRemaining = endTime - Date.now();
        const timeToFocus = Math.max(0, Math.ceil(msRemaining / 1000));
        if (focusOnTick) focusOnTick(timeToFocus);

        if (msRemaining <= 0){
            clearInterval(currentFocusInterval);
            if (focusOnFinish) focusOnFinish(name);
        }
    }, FOCUS_TIMER_TICK_MS);
}

export function toggleFocusMode(){
    if (isRunning){
        isRunning = false;
        clearInterval(currentFocusInterval);
        changeIcon(isRunning);
        remainingTime = endTime - Date.now();
    } else {
        endTime = Date.now() + remainingTime;
        isRunning = true;
        changeIcon(isRunning);
        runFocusInterval(currentTaskName);
    }
}