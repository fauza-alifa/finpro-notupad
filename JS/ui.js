class NotesUI {
  constructor() {
    this.currentNoteId = null;
    this.isEditing = false;
    this.initializeUI();
    this.setupEventListeners();
  }

  initializeUI() {
    this.renderNotes();
  }

  setupEventListeners() {
    const searchInput = document.querySelector(".custom-form");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.handleSearch(e.target.value);
      });
    }

    document.getElementById("noteTitle")?.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.saveNote();
      }
    });
  }

  renderNotes(notes = null) {
    const notesContainer = document.querySelector(".your-notes .row");
    const notesToRender = notes || notesData.getAllNotes();

    if (!notesContainer) {
      this.createNotesContainer();
    }

    const targetContainer =
      document.querySelector(".notes-list") ||
      document.querySelector(".your-notes .container");

    if (targetContainer) {
      if (notesToRender.length === 0) {
        targetContainer.innerHTML = `
          <div class="empty-state text-center py-5">
            <p>Belum ada catatan</p>
            <p>Mulai dengan menambahkan catatan pertama Anda!</p>
          </div>
        `;
      } else {
        targetContainer.innerHTML = notesToRender
          .map(
            (note) => `
          <div class="note mt-2 me-auto ms-auto" data-note-id="${note.id}">
            <h4 class="title">${this.escapeHtml(note.title)}</h4>
            <p class="description">
              ${this.escapeHtml(this.truncateContent(note.content))}
            </p>
            <div class="footer d-flex">
              <p class="time">${this.formatTimeAgo(note.updatedAt)}</p>
              <div class="ms-auto">
                <button class="btn note-btn" onclick="notesUI.editNote('${
                  note.id
                }')">
                  <i>Edit Catatan</i>
                </button>
                <button class="btn note-btn" onclick="notesUI.deleteNote('${
                  note.id
                }')">
                  <i>Hapus Catatan</i>
                </button>
              </div>
            </div>
          </div>
        `
          )
          .join("");
      }
    }
  }

  createNotesContainer() {
    const notesSection = document.querySelector(".your-notes");
    if (notesSection) {
      notesSection.innerHTML = `
        <div class="header d-flex">
          <h2 class="title mt-2">Catatan Kamu!</h2>
          <button class="btn ms-auto" onclick="openModal()">
            + Tambah Catatan
          </button>
        </div>
        <div class="notes-list"></div>
      `;
    }
  }

  handleSearch(query) {
    if (query.trim() === "") {
      this.renderNotes();
    } else {
      const filteredNotes = notesData.searchNotes(query);
      this.renderNotes(filteredNotes);
    }
  }

  openModal(noteId = null) {
    const modal = document.getElementById("modal");
    const titleInput = document.getElementById("noteTitle");
    const contentInput = document.getElementById("noteContent");

    if (noteId) {
      const note = notesData.getNoteById(noteId);
      if (note) {
        this.currentNoteId = noteId;
        this.isEditing = true;
        titleInput.value = note.title;
        contentInput.value = note.content;

        const saveBtn = document.querySelector(".btn-add");
        saveBtn.textContent = "Update Catatan +";
      }
    } else {
      this.currentNoteId = null;
      this.isEditing = false;
      titleInput.value = "";
      contentInput.value = "";

      const saveBtn = document.querySelector(".btn-add");
      saveBtn.textContent = "Simpan Catatan +";
    }

    modal.style.display = "flex";
    titleInput.focus();
  }

  saveNote() {
    const titleInput = document.getElementById("noteTitle");
    const contentInput = document.getElementById("noteContent");

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title && !content) {
      alert("Judul atau isi catatan harus diisi!");
      return;
    }

    let savedNote;

    if (this.isEditing && this.currentNoteId) {
      savedNote = notesData.updateNote(this.currentNoteId, { title, content });
    } else {
      savedNote = notesData.addNote({ title, content });
    }

    if (savedNote) {
      this.renderNotes();
      this.closeModal();
      this.showNotification(
        this.isEditing
          ? "Catatan berhasil diupdate!"
          : "Catatan berhasil disimpan!",
        "success"
      );
    }
  }

  editNote(noteId) {
    this.openModal(noteId);
  }

  deleteNote(noteId) {
    if (confirm("Apakah Anda yakin ingin menghapus catatan ini?")) {
      const success = notesData.deleteNote(noteId);
      if (success) {
        this.renderNotes();
        this.showNotification("Catatan berhasil dihapus!", "success");
      }
    }
  }

  closeModal() {
    const modal = document.getElementById("modal");
    modal.style.display = "none";
    this.currentNoteId = null;
    this.isEditing = false;
  }

  truncateContent(content, length = 100) {
    return content.length > length
      ? content.substring(0, length) + "..."
      : content;
  }

  formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Baru saja";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} menit lalu`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} jam lalu`;
    if (diffInSeconds < 2592000)
      return `${Math.floor(diffInSeconds / 86400)} hari lalu`;

    return this.formatDate(dateString);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  showNotification(message, type = "info") {
    console.log(`${type.toUpperCase()}: ${message}`);
  }
}

const modalExpense = document.getElementById("modalExpense");

function openExpense() {
  modalExpense.style.display = "flex";
}

function closeExpense() {
  modalExpense.style.display = "none";
}

function openOnboarding() {
  const modalOnboarding = document.getElementById("modalOnboarding");
  modalOnboarding.style.display = "flex";

  document.getElementById("inputNama").addEventListener("change", () => {});
}

function cekInput() {
  const input = document.getElementById("inputNama");
  const value = input.value.trim();

  if (value === "") {
    alert("Isi dulu yuk namanya!");
    input.focus();
    return false;
  }

  return true;
}

function closeOnboarding() {
  const modalOnboarding = document.getElementById("modalOnboarding");
  modalOnboarding.style.display = "none";
}

const todoOverlay = document.getElementById("todoOverlay");

function openTodo() {
  todoOverlay.style.display = "flex";
}

function closeTodo() {
  todoOverlay.style.display = "none";
}

function openModal(noteId = null) {
  notesUI.openModal(noteId);
}

function closeModal() {
  notesUI.closeModal();
}

function saveNote() {
  notesUI.saveNote();
}

let notesUI;
document.addEventListener("DOMContentLoaded", () => {
  notesUI = new NotesUI();
});
