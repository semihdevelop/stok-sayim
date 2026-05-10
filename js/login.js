const form = document.getElementById("loginForm");

const users = {
    admin: "1234",
    mehmet: "5678"
};

// şifre göster/gizle
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");

toggle.addEventListener("click", () => {
    password.type = password.type === "password" ? "text" : "password";
});

// login
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const user = document.getElementById("userSelect").value;
    const pass = password.value;
    const error = document.getElementById("error");
    const btn = document.querySelector(".login-btn");

    error.textContent = "";

    if (!user || !pass) {
        error.textContent = "Tüm alanları doldurun";
        return;
    }

    if (users[user] !== pass) {
        error.textContent = "Hatalı kullanıcı veya şifre";
        return;
    }

    // 🔥 LOADING
    btn.disabled = true;
    btn.textContent = "Giriş yapılıyor...";

    setTimeout(() => {
        localStorage.setItem("user", user);
        window.location.href = "dashboard.html";
    }, 1200);
});