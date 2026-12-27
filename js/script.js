let tasks = []; //Массив задач
let currentFilter = "all"; // Текущий фильтр

// Сохранение всех элементов в переменные
const taskList = document.querySelector("#task-list");
const emptyMsg = document.querySelector("#empty");
const counter = document.querySelector("#counter");
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const clearBtn = document.querySelector("#clear-done");

//Создание дефолтной заглушки
function defaultTasks() {
  return [
    { id: crypto.randomUUID(), text: "Изучить JavaScript", done: false },
    { id: crypto.randomUUID(), text: "Сделать To-Do", done: true },
    { id: crypto.randomUUID(), text: "Залить на GitHub", done: false },
  ];
}

//Загрузка из "БД"
function loadState() {
  const savedTasks = localStorage.getItem("tasks");
  if (savedTasks !== null) {
    try {
      tasks = JSON.parse(savedTasks);
    } catch (e) {
      tasks = defaultTasks();
    }
  } else {
    tasks = defaultTasks();
  }
  const savedFilter = localStorage.getItem("filter");
  if (savedFilter) {
    currentFilter = savedFilter;
  }
  saveTasks();
}

// Сохранение в "БД"
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("filter", currentFilter);
}

//Подстветка активного фильтра
function updateActiveFilter() {
  document.querySelectorAll(".app__filter").forEach((btn) => {
    btn.classList.toggle(
      "app__filter--active",
      btn.dataset.filter === currentFilter,
    );
  });
}

// Функция счетчика выполненых задач
function updateCounter() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  counter.textContent = `${done}✅ из ${total}⬜`;
}

// Тектст для пустого списка
function getEmptyMessage() {
  if (currentFilter === "active") return "Все задачи выполнены 🎉";
  if (currentFilter === "done") return "Нет выполненных задач";
  return "Пока нет задач. Добавь первую!";
}

// Функция вывода задач в список
function render() {
  taskList.innerHTML = "";
  const filtered = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task";
    li.dataset.id = task.id;
    if (task.done) li.classList.add("task--done");
    li.innerHTML = `<input type="checkbox" class="entry__switch" ${task.done ? "checked" : ""}>
    <span class='entry__label'>${task.text}</span>
    <button class='entry__drop' data-id='${task.id}'>✕</button>`;
    taskList.appendChild(li);
  });
  if (filtered.length === 0) {
    emptyMsg.hidden = false;
    emptyMsg.textContent = getEmptyMessage();
  } else {
    emptyMsg.hidden = true;
  }
  updateCounter();
}

loadState();
updateActiveFilter();
render();

// Добавление новых задач
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;
  const newTask = {
    id: crypto.randomUUID(),
    text: text,
    done: false,
  };
  tasks.push(newTask);
  input.value = "";
  saveTasks();
  render();
});

// Удаление задач по клику
taskList.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".entry__drop");
  if (!deleteBtn) return;
  const id = deleteBtn.dataset.id;
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
});

// Обработка выполнено/не выполнено
taskList.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task");
  if (!taskItem) return;
  if (event.target.closest(".task__delete")) return;

  const id = taskItem.dataset.id;
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, done: !task.done };
    }
    return task;
  });
  saveTasks();
  render();
});

// Фильтры задач
const filters = document.querySelector("#filters");
filters.addEventListener("click", (event) => {
  const btn = event.target.closest(".app__filter");
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  saveTasks();
  updateActiveFilter();
  render();
});

//Очистка выполненых задач из списка
clearBtn.addEventListener("click", () => {
  const hasDone = tasks.some((task) => task.done);
  if (!hasDone) return;

  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});
