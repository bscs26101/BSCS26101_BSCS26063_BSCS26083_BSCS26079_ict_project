requireLogin();

const STORAGE_KEY = "complaints";
const STATUSES = ["Pending", "In progress", "Cleaned"];

function loadComplaints() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { return []; }
}
function saveComplaints(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ }
}

function showMessage(text, ok) {
  const m = document.getElementById("message");
  m.className = "msg " + (ok ? "ok" : "error");
  m.textContent = text;
}

// What each role is allowed to do
function allowedStatuses(role) {
  if (role === "Area Officer") return ["Pending", "In progress"]; // cannot mark Cleaned
  return STATUSES;                                                 // Supervisor and Admin
}

function render() {
  const role = currentUser().role;
  const list = loadComplaints();
  const tbody = document.getElementById("rows");
  tbody.innerHTML = "";
  document.getElementById("empty").style.display = list.length ? "none" : "block";
  list.forEach((c, index) => {
    const tr = document.createElement("tr");
    [c.date, c.area, c.type, c.note || ""].forEach(text => {
      const td = document.createElement("td"); td.textContent = text; tr.appendChild(td);
    });
    const statusTd = document.createElement("td");
    statusTd.textContent = c.status; statusTd.className = "status-" + c.status.replace(" ", "-");
    tr.appendChild(statusTd);
    const actionTd = document.createElement("td");
    allowedStatuses(role).filter(s => s !== c.status).forEach(s => {
      const b = document.createElement("button");
      b.className = "small secondary"; b.textContent = s;
      b.addEventListener("click", () => {
        const all = loadComplaints(); all[index].status = s; saveComplaints(all); render();
      });
      actionTd.appendChild(b);
    });
    if (role === "Admin") { // only the admin can delete a complaint
      const del = document.createElement("button");
      del.className = "small"; del.textContent = "Delete";
      del.addEventListener("click", () => {
        const all = loadComplaints(); all.splice(index, 1); saveComplaints(all); render();
      });
      actionTd.appendChild(del);
    }
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  });
}

function addComplaint() {
  const area = document.getElementById("area").value;
  const date = document.getElementById("date").value;
  if (!area || !date) { showMessage("Please choose a district and a date.", false); return; }
  const list = loadComplaints();
  list.push({
    id: Date.now(),
    area: area,
    type: document.getElementById("type").value,
    date: date,
    note: document.getElementById("note").value.trim(),
    status: "Pending"
  });
  saveComplaints(list);
  document.getElementById("note").value = "";
  showMessage("Complaint added.", true);
  render();
}

const roleText = {
  "Area Officer": "You can add complaints and mark them In progress. A supervisor must mark them Cleaned.",
  "Supervisor": "You can add complaints and change any status.",
  "Admin": "You can add complaints, change any status and delete complaints."
};
const info = document.createElement("p");
info.className = "note";
info.textContent = "Logged in as " + currentUser().role + ". " + (roleText[currentUser().role] || "");
document.querySelector("main h1").insertAdjacentElement("afterend", info);

document.getElementById("date").value = new Date().toISOString().slice(0, 10);
document.getElementById("addBtn").addEventListener("click", addComplaint);

fetch("data/areas.json")
  .then(r => r.json())
  .then(areas => {
    const select = document.getElementById("area");
    areas.forEach(a => {
      const o = document.createElement("option");
      o.value = a.id; o.textContent = a.id + " (" + a.borough + ")";
      select.appendChild(o);
    });
  })
  .catch(() => showMessage("Could not load districts. Open the site through a web server (see README).", false));

render();