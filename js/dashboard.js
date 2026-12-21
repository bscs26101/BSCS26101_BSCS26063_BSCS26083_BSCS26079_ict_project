requireLogin();

function loadComplaints() {
  try { return JSON.parse(localStorage.getItem("complaints")) || []; } catch (e) { return []; }
}

fetch("data/areas.json")
  .then(r => r.json())
  .then(areas => {
    const complaints = loadComplaints();

    // Summary cards
    const total311 = areas.reduce((sum, a) => sum + (a.complaints_last_month || 0), 0);
    document.getElementById("statComplaints").textContent = total311.toLocaleString();
    document.getElementById("statPending").textContent = complaints.filter(c => c.status !== "Cleaned").length;
    document.getElementById("statAreas").textContent = areas.length;

    // Priority table (function from priority.js)
    const tbody = document.getElementById("priorityRows");
    getTopAreas(areas, complaints, 5).forEach((a, i) => {
      const tr = document.createElement("tr");
      [i + 1, a.id, a.borough, a.score, a.complaints, a.refuse_tons, a.diversion_rate_pct].forEach(v => {
        const td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    if (typeof Chart === "undefined") return; // charts need the internet (Chart.js CDN)

    // Bar chart: top 15 districts by 311 requests
    const top15 = areas.slice().sort((x, y) => (y.complaints_last_month || 0) - (x.complaints_last_month || 0)).slice(0, 15);
    new Chart(document.getElementById("barChart"), {
      type: "bar",
      data: { labels: top15.map(a => a.id), datasets: [{ label: "311 requests, June 2026", data: top15.map(a => a.complaints_last_month || 0), backgroundColor: "#1f6f5c" }] },
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Pie chart: staff complaints by status
    const statuses = ["Pending", "In progress", "Cleaned"];
    const counts = statuses.map(s => complaints.filter(c => c.status === s).length);
    if (counts.every(n => n === 0)) {
      document.getElementById("pieEmpty").style.display = "block";
    } else {
      new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: { labels: statuses, datasets: [{ data: counts, backgroundColor: ["#d97706", "#2563eb", "#16a34a"] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  })
  .catch(() => {
    document.querySelector("main").insertAdjacentHTML("afterbegin", '<div class="msg error">Could not load data. Open the site with Live Server.</div>');
  });