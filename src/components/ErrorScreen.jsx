import React from "react";

/** Shown instead of a blank page when the page breaks. */
export default class ErrorScreen extends React.Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="empty-state" role="alert">
        <div className="empty-state-text">This page didn't open</div>
        <div className="empty-state-hint">
          Something went wrong on this page. Your progress and notes are still saved.
        </div>
        <button className="quiz-restart-btn" onClick={() => window.location.reload()}>
          Open it again
        </button>
      </main>
    );
  }
}
