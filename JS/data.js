class NotesData {
  constructor() {
    this.notes = [];
    this.loadFromStorage();
  }

  initializeSampleData() {
    if (this.notes.length === 0) {
      this.notes = [
        {
          id: "1",
          title: "Resep Curry Udon",
          content:
            "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Eum perspiciatis veritatis explicabo aliquid quas doloremque?",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          title: "Ide Project JavaScript",
          content:
            "Buat aplikasi notes dengan fitur CRUD lengkap dan localStorage",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ];
      this.saveToStorage();
    }
  }

  getAllNotes() {
    return this.notes.sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );
  }

  getNoteById(id) {
    return this.notes.find((note) => note.id === id);
  }

  addNote(noteData) {
    const note = {
      id: Date.now().toString(),
      title: noteData.title || "Untitled",
      content: noteData.content || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.notes.unshift(note);
    this.saveToStorage();
    return note;
  }

  updateNote(id, noteData) {
    const noteIndex = this.notes.findIndex((note) => note.id === id);

    if (noteIndex !== -1) {
      this.notes[noteIndex] = {
        ...this.notes[noteIndex],
        title: noteData.title || this.notes[noteIndex].title,
        content: noteData.content || this.notes[noteIndex].content,
        updatedAt: new Date().toISOString(),
      };

      this.saveToStorage();
      return this.notes[noteIndex];
    }
    return null;
  }

  deleteNote(id) {
    this.notes = this.notes.filter((note) => note.id !== id);
    this.saveToStorage();
    return true;
  }

  searchNotes(query) {
    const searchTerm = query.toLowerCase();
    return this.notes.filter(
      (note) =>
        note.title.toLowerCase().includes(searchTerm) ||
        note.content.toLowerCase().includes(searchTerm)
    );
  }

  saveToStorage() {
    localStorage.setItem("notupadNotes", JSON.stringify(this.notes));
  }

  loadFromStorage() {
    const data = JSON.parse(localStorage.getItem("notupadNotes"));
    if (data) {
      this.notes = data;
    } else {
      this.initializeSampleData();
    }
  }
}

const notesData = new NotesData();
