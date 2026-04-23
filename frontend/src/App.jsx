import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/notes";

const COLORS = [
  "#ffffff", "#fef3c7", "#dbeafe", "#dcfce7",
  "#fce7f3", "#ede9fe", "#ffedd5", "#f1f5f9",
];

function NoteCard({ note, onDelete, onPin, onEdit }) {
  return (
    <div className="note-card" style={{ background: note.color }}>
      {note.pinned && <span className="pin-badge">Pinned</span>}
      <div className="note-header">
        <h3 className="note-title">{note.title}</h3>
        <div className="note-actions">
          <button className="icon-btn" onClick={() => onPin(note._id, note.pinned)}>
            {note.pinned ? "★" : "☆"}
          </button>
          <button className="icon-btn" onClick={() => onEdit(note)}>✎</button>
          <button className="icon-btn danger" onClick={() => onDelete(note._id)}>✕</button>
        </div>
      </div>
      <p className="note-content">{note.content}</p>
      <span className="note-date">
        {new Date(note.createdAt).toLocaleDateString("en-US", {
          month: "short", day: "numeric",
        })}
      </span>
    </div>
  );
}

function Modal({ note, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [color, setColor] = useState(note?.color || "#ffffff");

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;
    onSave({ title, content, color });
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{note?._id ? "Edit note" : "New note"}</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <input
          className="modal-input"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="modal-textarea"
          placeholder="Write your note here…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
        />
        <div className="color-row">
          <span className="color-label">Color</span>
          {COLORS.map((c) => (
            <button
              key={c}
              className={`color-dot ${color === c ? "selected" : ""}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>
            {note?._id ? "Save changes" : "Add note"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(API);
      setNotes(res.data);
    } catch {
      console.error("Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  const handleSave = async (data) => {
    try {
      if (modal?._id) {
        await axios.patch(`${API}/${modal._id}`, data);
      } else {
        await axios.post(API, data);
      }
      setModal(null);
      fetchNotes();
    } catch {
      console.error("Failed to save note");
    }
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/${id}`);
    fetchNotes();
  };

  const handlePin = async (id, pinned) => {
    await axios.patch(`${API}/${id}`, { pinned: !pinned });
    fetchNotes();
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  const pinned = filtered.filter((n) => n.pinned);
  const others = filtered.filter((n) => !n.pinned);

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">
          <span className="logo-icon">N</span>
          <span className="logo-text">Notes</span>
        </div>
        <input
          className="search"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-primary" onClick={() => setModal({})}>
          + New note
        </button>
      </header>

      <main className="main">
        {loading ? (
          <div className="empty-state">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✎</div>
            <p>No notes yet. Create your first one!</p>
            <button className="btn-primary" onClick={() => setModal({})}>
              + New note
            </button>
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <>
                <p className="section-label">Pinned</p>
                <div className="notes-grid">
                  {pinned.map((note) => (
                    <NoteCard key={note._id} note={note}
                      onDelete={handleDelete} onPin={handlePin} onEdit={setModal} />
                  ))}
                </div>
              </>
            )}
            {others.length > 0 && (
              <>
                {pinned.length > 0 && <p className="section-label">Others</p>}
                <div className="notes-grid">
                  {others.map((note) => (
                    <NoteCard key={note._id} note={note}
                      onDelete={handleDelete} onPin={handlePin} onEdit={setModal} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {modal !== null && (
        <Modal note={modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}