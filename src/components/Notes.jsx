import React, { useId, useState } from "react";

export default function Notes({ notes, onAdd, onRemove, onUpdate, language }) {
  const id = useId();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);

  const filtered = notes.filter((n) => n.language === language || n.language === "all");

  function handleSubmit() {
    if (!title.trim()) return;

    if (editingId) {
      onUpdate(editingId, {
        title: title.trim(),
        content: content.trim(),
        updatedAt: Date.now(),
      });
      setEditingId(null);
    } else {
      onAdd({
        id: `note-${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        language,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setTitle("");
    setContent("");
    setShowForm(false);
  }

  function startEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setShowForm(true);
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setShowForm(false);
  }

  return (
    <div className="notes-container fade-in">
      <div className="bookmarks-header">
        <h2 className="section-title">Personal Notes</h2>
        <button
          className="add-btn"
          onClick={() => {
            if (showForm) cancelEdit();
            else setShowForm(true);
          }}
        >
          {showForm ? "✕ Cancel" : "+ New Note"}
        </button>
      </div>

      {showForm && (
        <div className="bookmark-form slide-up">
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-title`}>
              Title *
            </label>
            <input
              id={`${id}-title`}
              className="form-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My notes on closures"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-content`}>
              Content
            </label>
            <textarea
              id={`${id}-content`}
              className="form-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Your personal notes, observations, things to remember..."
              rows={8}
            />
          </div>
          <button className="form-submit" onClick={handleSubmit}>
            {editingId ? "Update Note" : "Save Note"}
          </button>
        </div>
      )}

      {filtered.length === 0 && !showForm && (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <div className="empty-state-text">No notes yet</div>
          <div className="empty-state-hint">
            Add personal notes about concepts you want to rehearse or remember.
          </div>
        </div>
      )}

      <div className="notes-list">
        {filtered.map((note) => (
          <div key={note.id} className="note-card">
            <div className="bookmark-card-header">
              <div className="bookmark-title">{note.title}</div>
              <div className="note-actions">
                <button className="note-edit-btn" onClick={() => startEdit(note)}>
                  Edit
                </button>
                <button className="bookmark-delete" onClick={() => onRemove(note.id)}>
                  ✕
                </button>
              </div>
            </div>
            {note.content && <div className="note-content">{note.content}</div>}
            <div className="note-meta">
              {new Date(note.updatedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
