// Helper: Get users from localStorage
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

// Helper: Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Helper: Set logged-in user
function setLoggedInUser(user) {
    localStorage.setItem('loggedInUser', JSON.stringify(user));
}

// Helper: Get logged-in user
function getLoggedInUser() {
    return JSON.parse(localStorage.getItem('loggedInUser'));
}

// Switch between login and register forms
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const formTitle = document.getElementById('form-title');
const toggleLink = document.getElementById('toggle-link');
const authMessage = document.getElementById('auth-message');

if (document.getElementById('show-register')) {
    document.getElementById('show-register').onclick = function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        formTitle.textContent = 'Register';
        toggleLink.innerHTML = 'Already have an account? <a href="#" id="show-login">Login</a>';
        authMessage.textContent = '';
        document.getElementById('show-login').onclick = showLogin;
    };
}
function showLogin(e) {
    if (e) e.preventDefault();
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    formTitle.textContent = 'Login';
    toggleLink.innerHTML = 'Don\'t have an account? <a href="#" id="show-register">Register</a>';
    authMessage.textContent = '';
    document.getElementById('show-register').onclick = function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        formTitle.textContent = 'Register';
        toggleLink.innerHTML = 'Already have an account? <a href="#" id="show-login">Login</a>';
        authMessage.textContent = '';
        document.getElementById('show-login').onclick = showLogin;
    };
}

// Register
registerForm.onsubmit = function(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const gmail = document.getElementById('register-gmail').value.trim().toLowerCase();
    const password = document.getElementById('register-password').value;
    if (!name || !gmail || !password) {
        authMessage.textContent = 'All fields are required.';
        return;
    }
    let users = getUsers();
    if (users.find(u => u.gmail === gmail)) {
        authMessage.textContent = 'Gmail already registered.';
        return;
    }
    const user = { name, gmail, password };
    users.push(user);
    saveUsers(users);
    setLoggedInUser(user);
    window.location.href = 'index.html';
};

// Login
loginForm.onsubmit = function(e) {
    e.preventDefault();
    const gmail = document.getElementById('login-gmail').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;
    let users = getUsers();
    const user = users.find(u => u.gmail === gmail && u.password === password);
    if (!user) {
        authMessage.textContent = 'Invalid Gmail or password.';
        return;
    }
    setLoggedInUser(user);
    window.location.href = 'index.html';
};

// If already logged in, redirect to main app
if (getLoggedInUser()) {
    window.location.href = 'index.html';
} 