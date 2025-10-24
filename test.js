class Todo {
    constructor(container) {
        this.container = container;
        this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    }

    save() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    addTask(text, dueDate) {
        this.tasks.push({ id: Date.now(), text, dueDate, completed: false });
        this.save();
        this.draw();
    }

    removeTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
        this.draw();
    }

    editTask(id, newText) {
        const task = this.tasks.find(t => t.id === id);
        if(task){ task.text = newText; this.save(); this.draw(); }
    }

    editDate(id, newDate) {
        const task = this.tasks.find(t => t.id === id);
        if(task){ task.dueDate = newDate; this.save(); this.draw(); }
    }

    toggleCompleted(id) {
        const task = this.tasks.find(t => t.id === id);
        if(task){ task.completed = !task.completed; this.save(); this.draw(); }
    }

    draw(searchTerm='') {
        this.container.innerHTML = '';
        const term = searchTerm.trim().toLowerCase();
        const filtered = this.tasks.filter(t => t.text.toLowerCase().includes(term));

        if(filtered.length === 0){
            const li = document.createElement('li');
            li.textContent = term ? 'Brak wyników wyszukiwania' : 'Brak zadań';
            li.style.fontStyle = 'italic';
            li.style.color = '#777';
            this.container.appendChild(li);
            return;
        }

        filtered.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item';

            // Checkbox
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', e => {
                e.stopPropagation();
                this.toggleCompleted(task.id);
            });

            // Treść + data
            const content = document.createElement('div');
            content.className = 'task-content';

            const textDiv = document.createElement('div');
            textDiv.className = 'task-text';
            if(term){
                const regex = new RegExp(`(${term})`, 'gi');
                textDiv.innerHTML = task.text.replace(regex, '<span class="highlight">$1</span>');
            } else textDiv.textContent = task.text;

            const dateDiv = document.createElement('div');
            dateDiv.className = 'task-date';
            if(task.dueDate){
                dateDiv.textContent = new Date(task.dueDate).toLocaleDateString('pl-PL');
                dateDiv.style.whiteSpace = 'nowrap';
                dateDiv.style.fontSize = '14px';
                dateDiv.style.color = '#777';
            }

            content.appendChild(textDiv);
            content.appendChild(dateDiv);

            // Usuwanie
            const delBtn = document.createElement('button');
            delBtn.textContent = '🗑️';
            delBtn.className = 'delete-btn';
            delBtn.addEventListener('click', e => {
                e.stopPropagation();
                this.removeTask(task.id);
            });

            li.appendChild(checkbox);
            li.appendChild(content);
            li.appendChild(delBtn);

            // Edycja tekstu
            textDiv.addEventListener('click', e => {
                e.stopPropagation();
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'task-edit-input';
                input.value = task.text;
                textDiv.replaceWith(input);
                input.focus();
                const saveText = () => {
                    const val = input.value.trim();
                    if(val.length >= 3) this.editTask(task.id, val);
                    else this.draw();
                };
                input.addEventListener('blur', saveText);
                input.addEventListener('keypress', e => { if(e.key==='Enter') saveText(); });
            });

            // Edycja daty
            dateDiv.addEventListener('click', e => {
                e.stopPropagation();
                const input = document.createElement('input');
                input.type = 'date';
                input.className = 'task-edit-date';
                input.value = task.dueDate || '';
                input.min = new Date().toISOString().slice(0,10);
                dateDiv.replaceWith(input);
                input.focus();
                const saveDate = () => {
                    this.editDate(task.id, input.value || null);
                };
                input.addEventListener('blur', saveDate);
                input.addEventListener('keypress', e => { if(e.key==='Enter') saveDate(); });
            });

            this.container.appendChild(li);
        });
    }
}

// ---- Inicjalizacja ----
document.addEventListener('DOMContentLoaded', () => {
    const taskList = document.getElementById('taskList');
    const newTaskInput = document.getElementById('newTaskInput');
    const dueDateInput = document.getElementById('dueDateInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const searchInput = document.getElementById('searchInput');
    const errorMessage = document.getElementById('errorMessage');

    const todo = new Todo(taskList);
    todo.draw();

    // Dodawanie zadania
    addTaskBtn.addEventListener('click', () => {
        const text = newTaskInput.value.trim();
        const due = dueDateInput.value;
        errorMessage.style.display = 'none';

        if(text.length < 3){ errorMessage.textContent='Min. 3 znaki'; errorMessage.style.display='block'; return; }
        if(text.length > 255){ errorMessage.textContent='Max. 255 znaków'; errorMessage.style.display='block'; return; }
        if(due && new Date(due).getTime() <= new Date().getTime()){ errorMessage.textContent='Data w przyszłości'; errorMessage.style.display='block'; return; }

        todo.addTask(text, due);
        newTaskInput.value = '';
        dueDateInput.value = '';
    });

    newTaskInput.addEventListener('keypress', e => { if(e.key==='Enter') addTaskBtn.click(); });

    // Wyszukiwanie
    searchInput.addEventListener('input', () => {
        const val = searchInput.value;
        if(val.length >= 2) todo.draw(val);
        else todo.draw();
    });
});
