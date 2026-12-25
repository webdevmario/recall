import React, { useId, useState } from "react";

export default function Bookmarks({ bookmarks, onAdd, onRemove, language }) {
  const id = useId();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [tagInput, setTagInput] = useState("");

  const filtered = bookmarks.filter((b) => b.language === language || b.language === "all");

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `bm-${Date.now()}`,
      title: title.trim(),
      url: url.trim(),
      note: note.trim(),
      tags: tagInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      language,
      createdAt: Date.now(),
    });
    setTitle("");
    setUrl("");
    setNote("");
    setTagInput("");
    setShowForm(false);
  }

  return (
    <div className="bookmarks-container fade-in">
      <div className="bookmarks-header">
        <h2 className="section-title">Bookmarks & References</h2>
        <button className="add-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancel" : "+ Add Bookmark"}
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
              placeholder="e.g. MDN Closures Guide"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-url`}>
              URL
            </label>
            <input
              id={`${id}-url`}
              className="form-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-notes`}>
              Notes
            </label>
            <textarea
              id={`${id}-notes`}
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Why this is useful, what to come back to..."
              rows={3}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-tags`}>
              Tags (comma-separated)
            </label>
            <input
              id={`${id}-tags`}
              className="form-input"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="closures, reference, important"
            />
          </div>
          <button className="form-submit" onClick={handleSubmit}>
            Save Bookmark
          </button>
        </div>
      )}

      {filtered.length === 0 && !showForm && (
        <div className="empty-state">
          <div className="empty-state-icon">🔗</div>
          <div className="empty-state-text">No bookmarks yet</div>
          <div className="empty-state-hint">
            Save links to docs, articles, or tutorials you want to come back to.
          </div>
        </div>
      )}

      <div className="bookmarks-list">
        {filtered.map((bm) => (
          <div key={bm.id} className="bookmark-card">
            <div className="bookmark-card-header">
              <div className="bookmark-title">{bm.title}</div>
              <button className="bookmark-delete" onClick={() => onRemove(bm.id)} title="Remove bookmark">
                ✕
              </button>
            </div>
            {bm.url && (
              <a className="bookmark-url" href={bm.url} target="_blank" rel="noopener noreferrer">
                {bm.url}
              </a>
            )}
            {bm.note && <p className="bookmark-note">{bm.note}</p>}
            {bm.tags && bm.tags.length > 0 && (
              <div className="card-tags">
                {bm.tags.map((tag) => (
                  <span key={tag} className="card-tag">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
