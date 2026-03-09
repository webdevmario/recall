import React from 'react';
import { getCategories, getCategoryCounts } from '../utils/helpers.js';

export default function Sidebar({ cards, activeCategory, onCategoryChange, stats }) {
  const categories = getCategories(cards);
  const counts = getCategoryCounts(cards);
  const progressPct = stats.total > 0 ? Math.round((stats.reviewed / stats.total) * 100) : 0;

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">Progress</div>
        <div className="sidebar-progress">
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="progress-text">{progressPct}% reviewed · {stats.total} cards</div>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Categories</div>
        <div
          className={`sidebar-item ${activeCategory === null ? 'active' : ''}`}
          onClick={() => onCategoryChange(null)}
        >
          <span>All Cards</span>
          <span className="sidebar-count">{cards.length}</span>
        </div>
        {categories.map((cat) => (
          <div
            key={cat}
            className={`sidebar-item ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat)}
          >
            <span>{cat}</span>
            <span className="sidebar-count">{counts[cat]}</span>
          </div>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Stats</div>
        <div className="sidebar-item" style={{ cursor: 'default' }}>
          <span>Mastered</span>
          <span className="sidebar-count">{stats.mastered}</span>
        </div>
        <div className="sidebar-item" style={{ cursor: 'default' }}>
          <span>Struggling</span>
          <span className="sidebar-count">{stats.struggling}</span>
        </div>
      </div>
    </aside>
  );
}
