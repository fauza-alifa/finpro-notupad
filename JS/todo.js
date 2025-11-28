const overlay = document.getElementById("todoOverlay");
document.getElementById("openbtntodo").onclick = () =>
  (overlay.style.display = "flex");
document.getElementById("btnCancel").onclick = () =>
  (overlay.style.display = "none");

document.querySelectorAll(".tag-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".tag-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  })
);

const addItemBtn = document.getElementById("addItemBtn");
const todoList = document.getElementById("todoList");
const tags = document.querySelectorAll(".tag-btn");

addItemBtn.addEventListener("click", () => {
  const node = document.createElement("div");
  node.className = "todo-item";
  node.innerHTML = `
        <input type="checkbox" class="form-check-input ms-1">
        <input class="form-control bg-transparent border-0" placeholder="Tulis To-Do List mu..." />
        <button class="btn btn-sm btn-outline-secondary ms-auto" onclick="this.closest('.todo-item').remove()"><i class="bi bi-trash"></i></button>
      `;
  todoList.appendChild(node);
  node.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

tags.forEach((t) =>
  t.addEventListener("click", () => {
    tags.forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
  })
);

document.getElementById("btnCancel").addEventListener("click", () => {
  document.getElementById("namaTugas").value = "";
  document.getElementById("date").value = "";
  document.getElementById("time").value = "";
  todoList.innerHTML = "";
});

document.getElementById("btnSubmit").addEventListener("click", () => {
  const nama = document.getElementById("namaTugas").value.trim();
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const tag = document.querySelector(".tag-btn.active")?.dataset?.tag || "";

  const items = Array.from(
    todoList.querySelectorAll(
      ".todo-item input[type=text], .todo-item input:not([type])"
    )
  )
    .map((i) => i.value.trim())
    .filter(Boolean);

  if (!nama) {
    alert("Masukkan nama tugas dulu.");
    return;
  }
  const payload = {
    nama,
    date,
    time,
    tag,
    items,
    done: false,
    createdAt: Date.now(),
  };
  const existing = JSON.parse(localStorage.getItem("tugas") || "[]");
  existing.push(payload);
  localStorage.setItem("tugas", JSON.stringify(existing));

  alert("Tugas tersimpan ke dashboard!");

  document.getElementById("btnCancel").click();
  loadTodoToDashboard();
});

function loadTodoToDashboard() {
  const output = document.getElementById("todoOutput");
  const data = JSON.parse(localStorage.getItem("tugas") || "[]");

  if (data.length === 0) {
    output.innerHTML = `<li>
        <span class="text">Belum ada tugas 😊 </span>
      </li>`;
    return;
  }

  const last = data[data.length - 1];

  output.innerHTML = `
    <div style="margin-bottom:10px;">
      <h4 style="font-weight:700">${last.nama}</h4>
      <div style="display:flex; align-items:center; gap:10px; font-size:14px; color:#555;">
        <span>📅 ${last.date || "-"}</span>
        <span>⏰ ${last.time || "-"}</span>
        <span style="
          background:#d9eaff;
          padding:4px 10px;
          border-radius:12px;
          font-weight:600;
          color:#072032;
        ">${last.tag}</span>
      </div>
    </div>

    ${last.items
      .map(
        (item) => `
      <li style="list-style:none; display:flex; align-items:center; gap:10px; margin-top:4px;">
        <input type="checkbox">
        <span class="text">${item}</span>
      </li>
    `
      )
      .join("")} 
  `;
}
