// Demo staff accounts (for the presentation only; a real system would check a database)
const ACCOUNTS = [
  { username: "supervisor", password: "super123",   role: "Supervisor" },
  { username: "officer",    password: "officer123", role: "Area Officer" },
  { username: "admin",      password: "admin123",   role: "Admin" }
];

function login(username, password) {
  const account = ACCOUNTS.find(a => a.username === username && a.password === password);
  if (!account) return false;
  sessionStorage.setItem("user", JSON.stringify({ username: account.username, role: account.role }));
  return true;
}

function currentUser() {
  try { return JSON.parse(sessionStorage.getItem("user")); } catch (e) { return null; }
}

// Call at the top of a protected page: sends visitors to the login page
function requireLogin() {
  if (!currentUser()) window.location.href = "login.html";
}

function logout() {
  sessionStorage.removeItem("user");
  window.location.href = "login.html";
}

// Builds the navigation bar inside <nav id="nav"></nav> on every page
function renderNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const user = currentUser();
  const links = [["index.html", "Home"]];
  if (user) { links.push(["complaints.html", "Complaints"], ["dashboard.html", "Dashboard"]); }
  else { links.push(["login.html", "Staff Login"]); }
  links.forEach(([href, text]) => {
    const a = document.createElement("a");
    a.href = href; a.textContent = text; nav.appendChild(a);
  });
  const spacer = document.createElement("span"); spacer.className = "spacer"; nav.appendChild(spacer);
  if (user) {
    const who = document.createElement("span"); who.className = "who";
    who.textContent = user.username + " (" + user.role + ")"; nav.appendChild(who);
    const btn = document.createElement("button"); btn.className = "small secondary";
    btn.textContent = "Logout"; btn.style.marginTop = "0"; btn.addEventListener("click", logout);
    nav.appendChild(btn);
  }
}
document.addEventListener("DOMContentLoaded", renderNav);