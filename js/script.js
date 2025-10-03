// Ambil semua elemen yang dibutuhkan
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const dateInput = document.getElementById('dateInput');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');

// Array untuk menyimpan semua todo
let todos = [];
let currentFilter = 'all';

// Set tanggal minimum ke hari ini
dateInput.min = new Date().toISOString().split('T')[0];

// Load data dari localStorage saat halaman dibuka
window.addEventListener('DOMContentLoaded', function() {
    loadTodos();
    renderTodos();
});

// Handle submit form
todoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    addTodo();
});

// Handle filter buttons
filterButtons.forEach(button => {
    button.addEventListener('click', function() {
        // Hapus class active dari semua button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Tambah class active ke button yang diklik
        this.classList.add('active');
        
        currentFilter = this.dataset.filter;
        renderTodos();
    });
});

// Fungsi untuk menambah todo baru
function addTodo() {
    const todoText = todoInput.value.trim();
    const todoDate = dateInput.value;

    // Validasi input - pastikan text tidak kosong
    if (todoText === '') {
        alert('Tugas tidak boleh kosong!');
        return;
    }

    // Validasi tanggal - pastikan tanggal diisi
    if (todoDate === '') {
        alert('Tanggal harus diisi!');
        return;
    }

    // Buat object todo baru
    const newTodo = {
        id: Date.now(), // pakai timestamp sebagai id unik
        text: todoText,
        date: todoDate,
        completed: false
    };

    // Tambahkan ke array todos
    todos.push(newTodo);

    // Simpan ke localStorage
    saveTodos();

    // Render ulang daftar todo
    renderTodos();

    // Reset form
    todoInput.value = '';
    dateInput.value = '';
    todoInput.focus();
}

// Fungsi untuk toggle status completed
function toggleComplete(id) {
    // Cari todo berdasarkan id
    const todo = todos.find(t => t.id === id);
    if (todo) {
        // Ubah status completed
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Fungsi untuk hapus todo
function deleteTodo(id) {
    // Konfirmasi dulu sebelum hapus
    if (confirm('Yakin ingin menghapus tugas ini?')) {
        // Filter array, buang yang id-nya sama
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
    }
}

// Fungsi untuk render semua todo ke halaman
function renderTodos() {
    // Filter todo sesuai dengan filter yang aktif
    let filteredTodos = todos;
    
    if (currentFilter === 'pending') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    // Cek apakah ada todo yang ditampilkan
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    // Buat HTML untuk setiap todo
    todoList.innerHTML = filteredTodos.map(todo => {
        // Format tanggal supaya lebih mudah dibaca
        const formattedDate = formatDate(todo.date);
        
        return `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    onchange="toggleComplete(${todo.id})"
                >
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-date">📅 ${formattedDate}</div>
                </div>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">
                    Hapus
                </button>
            </div>
        `;
    }).join('');
}

// Fungsi untuk format tanggal jadi lebih enak dibaca
function formatDate(dateString) {
    const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    const date = new Date(dateString + 'T00:00:00');
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
}

// Fungsi untuk simpan ke localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Fungsi untuk load dari localStorage
function loadTodos() {
    const saved = localStorage.getItem('todos');
    if (saved) {
        todos = JSON.parse(saved);
    }
}