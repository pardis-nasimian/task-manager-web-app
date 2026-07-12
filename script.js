const todoInput = document.getElementById('todo-input');
const todoPriority = document.getElementById('todo-priority');
const todoDueDate = document.getElementById('todo-duedate');
const todoTime = document.getElementById('todo-time');
const searchInput = document.getElementById('search-input');
const filterPriority = document.getElementById('filter-priority');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const completedList = document.getElementById('completed-list');
const completedSection = document.getElementById('completed-section');
const errorMessage = document.getElementById('error-message');
const statsText = document.getElementById('stats-text');
const themeToggle = document.getElementById('theme-toggle');
const moonIcon = document.getElementById('moon-icon');
const sunIcon = document.getElementById('sun-icon');
const fractionText = document.getElementById('fraction-text');
const progressBarFill = document.getElementById('progress-bar-fill');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentTheme = localStorage.getItem('theme') || 'light';
let editingTodoId = null;

document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcons();
    renderTodos();
    
    addBtn.addEventListener('click', handleAddTodo);
    
    // افزودن با فشردن کلید Enter
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAddTodo();
    });

    themeToggle.addEventListener('click', toggleTheme);
    searchInput.addEventListener('input', renderTodos);
    filterPriority.addEventListener('change', renderTodos);

    // فعال‌سازی قابلیت کشیدن و رها کردن
    initDragAndDrop(todoList);
    initDragAndDrop(completedList);
});

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcons();
}

function updateThemeIcons() {
    if (currentTheme === 'dark') {
        moonIcon.classList.add('hidden');
        sunIcon.classList.remove('hidden');
    } else {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
}

function handleAddTodo() {
    const title = todoInput.value.trim();
    if (!title) {
        errorMessage.textContent = 'Please enter a task title!';
        return;
    }
    errorMessage.textContent = '';

    const priority = todoPriority.value || '2';
    const date = todoDueDate.value;
    const time = todoTime.value;
    
    let deadlineDate = date ? date.split('-').reverse().join('/') : '';
    let deadlineTime = date && time ? time : '';

    if (editingTodoId) {
        todos = todos.map(t => t.id === editingTodoId ? { ...t, title, priority, dueDate: deadlineDate, dueTime: deadlineTime } : t);
        editingTodoId = null;
        addBtn.textContent = 'Add';
    } else {
        todos.push({
            id: Date.now().toString(),
            title,
            priority,
            dueDate: deadlineDate,
            dueTime: deadlineTime,
            completed: false
        });
    }

    todoInput.value = '';
    todoDueDate.value = '';
    todoTime.value = '';
    todoPriority.value = ''; 
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

function renderTodos() {
    todoList.innerHTML = '';
    completedList.innerHTML = '';

    const query = searchInput.value.toLowerCase();
    const filter = filterPriority.value;

    let filtered = todos.filter(t => t.title.toLowerCase().includes(query));
    if (filter !== 'all') filtered = filtered.filter(t => t.priority === filter);

    // ==========================================
    // منطق جدید: مرتب‌سازی بر اساس نزدیک بودن ددلاین
    // ==========================================
    filtered.sort((a, b) => {
        // اگر تسک ددلاین نداشته باشد، زمان بسیار دوری به آن اختصاص می‌دهیم تا برود آخر لیست
        const getTimeValue = (todo) => {
            if (!todo.dueDate) return Infinity; 
            const parts = todo.dueDate.split('/'); // DD/MM/YYYY
            const timeStr = todo.dueTime || '23:59';
            // تبدیل به فرمت استاندارد YYYY-MM-DD
            const formattedDateStr = `${parts[2]}-${parts[1]}-${parts[0]}T${timeStr}`;
            const timeStamp = new Date(formattedDateStr).getTime();
            return isNaN(timeStamp) ? Infinity : timeStamp;
        };

        return getTimeValue(a) - getTimeValue(b);
    });

    let completedCount = 0;

    filtered.forEach(todo => {
        const node = createTodoNode(todo);
        if (todo.completed) {
            completedList.appendChild(node);
            completedCount++;
        } else {
            todoList.appendChild(node);
        }
    });

    if (completedCount > 0) {
        completedSection.classList.remove('hidden');
    } else {
        completedSection.classList.add('hidden');
    }

    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    statsText.textContent = `Total: ${total} | Completed: ${completed} | Pending: ${total - completed}`;
    fractionText.textContent = `${completed}/${total}`;
    progressBarFill.style.width = total ? `${Math.round((completed / total) * 100)}%` : '0%';
}

function createTodoNode(todo) {
    const li = document.createElement('li');
    li.className = `todo-item priority-${todo.priority === '1' ? 'high' : todo.priority === '2' ? 'medium' : 'low'}`;
    li.setAttribute('draggable', 'true'); 
    li.setAttribute('data-id', todo.id);
    if (todo.completed) li.classList.add('completed');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', (e) => {
        // ۱. وضعیت تسک را تغییر می‌دهیم
        todo.completed = checkbox.checked;
        
        // ۲. ذخیره‌سازی در LocalStorage (مطمئن شو اسم کلید با بقیه کدهات یکی باشه)
        if (typeof saveDataToLocalStorage === 'function') {
            saveDataToLocalStorage();
        } else {
            localStorage.setItem('todos', JSON.stringify(todos));
        }

        // ۳. افکت خروج به صورت Fade Out کاملاً نرم
        const taskElement = e.target.closest('.todo-item');
        if (taskElement) {
            taskElement.style.transition = "opacity 0.4s ease, transform 0.4s ease";
            taskElement.style.opacity = "0"; // کاملاً محو و ناپدید شدن
            taskElement.style.transform = "translateY(-5px)"; // یک کوچولو حرکت رو به بالا برای حس زنده‌تر بودن انیمیشن
        }

        // ۴. مکث ۴۰۰ میلی‌ثانیه‌ای برای دیدن تیک آبی و اجرای انیمیشن، سپس رندر مجدد لیست
        setTimeout(() => {
            renderTodos();
        }, 400);
    });

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.title;

    // ویرایش درون‌خطی با دوبار کلیک
    textSpan.addEventListener('dblclick', () => {
        if (todo.completed) return; 
        
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-inline-input';
        editInput.value = textSpan.textContent;
        
        li.replaceChild(editInput, textSpan);
        editInput.focus();

        const saveInlineEdit = () => {
            const newTitle = editInput.value.trim();
            if (newTitle) {
                todo.title = newTitle;
                localStorage.setItem('todos', JSON.stringify(todos));
            }
            renderTodos();
        };

        editInput.addEventListener('blur', saveInlineEdit);
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveInlineEdit();
        });
    });

    li.appendChild(checkbox);
    li.appendChild(textSpan);

    // پردازش کادر تایمر پالس‌زن و سیستم هشدار انقضا (Soon!)
    if (todo.dueDate) {
        const dateDisplay = document.createElement('span');
        dateDisplay.className = 'todo-date-display';
        dateDisplay.innerHTML = `📅 ${todo.dueDate}`;
        
        if (todo.dueTime) {
            const timeClock = document.createElement('span');
            timeClock.className = 'pulse-clock';
            timeClock.textContent = todo.dueTime;

            const parts = todo.dueDate.split('/');
            const formattedDateStr = `${parts[2]}-${parts[1]}-${parts[0]}T${todo.dueTime}`;
            const targetTime = new Date(formattedDateStr).getTime();
            const now = Date.now();
            
            // فعال‌سازی کادر قرمز در صورت باقی‌ماندن کمتر از ۲۴ ساعت یا انقضای زمان ددلاین
            if (!todo.completed && targetTime && (targetTime - now < 86400000)) {
                timeClock.classList.add('warning-alert');
            }

            dateDisplay.appendChild(timeClock);
        }
        li.appendChild(dateDisplay);
    }

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-text-btn edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
        todoInput.value = todo.title;
        todoPriority.value = todo.priority;
        if (todo.dueDate) {
            todoDueDate.value = todo.dueDate.split('/').reverse().join('-');
        }
        todoTime.value = todo.dueTime || '';
        editingTodoId = todo.id;
        addBtn.textContent = 'Save';
        todoInput.focus();
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-text-btn delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
        todos = todos.filter(t => t.id !== todo.id);
        localStorage.setItem('todos', JSON.stringify(todos));
        renderTodos();
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(actions);

    li.addEventListener('dragstart', () => li.classList.add('dragging'));
    li.addEventListener('dragend', () => li.classList.remove('dragging'));

    return li;
}

// توابع مدیریت ساختار درگ اند دراپ لوکال کارت‌ها
function initDragAndDrop(container) {
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        const draggingItem = document.querySelector('.dragging');
        const afterElement = getDragAfterElement(container, e.clientY);
        if (afterElement == null) {
            container.appendChild(draggingItem);
        } else {
            container.insertBefore(draggingItem, afterElement);
        }
    });

    container.addEventListener('drop', () => {
        const reorderedIds = Array.from(container.querySelectorAll('.todo-item')).map(li => li.getAttribute('data-id'));
        const newTodos = [];
        
        reorderedIds.forEach(id => {
            const found = todos.find(t => t.id === id);
            if (found) newTodos.push(found);
        });

        todos.forEach(t => {
            if (!newTodos.some(nt => nt.id === t.id)) {
                newTodos.push(t);
            }
        });

        todos = newTodos;
        localStorage.setItem('todos', JSON.stringify(todos));
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}