import React, { useMemo } from "react";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import python from "highlight.js/lib/languages/python";
import php from "highlight.js/lib/languages/php";
import go from "highlight.js/lib/languages/go";

hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("python", python);
hljs.registerLanguage("php", php);
hljs.registerLanguage("go", go);

function highlight(code, language) {
  if (!code) return "";
  try {
    return hljs.getLanguage(language)
      ? hljs.highlight(code, { language }).value
      : hljs.highlightAuto(code).value;
  } catch {
    return code.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  }
}

export default function Card({ card, isFlipped, onFlip }) {
  // hljs output is escaped HTML; rendering it via innerHTML (instead of letting
  // hljs mutate a React-owned node) keeps React's DOM in sync between cards.
  const codeHtml = useMemo(() => highlight(card.code, card.language), [card.code, card.language]);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the keyboard has Space and the Reveal button
    <div className="card-container" onClick={onFlip}>
      <div className={`card-flipper ${isFlipped ? "flipped" : ""}`}>
        <div className="card-face card-front" aria-hidden={isFlipped}>
          <div className="card-front-label">{card.category}</div>
          <div className="card-front-topic">{card.topic}</div>
          <div className="card-front-hint">{card.front}</div>
          <div className="card-flip-prompt">
            <span className="hint-pointer">
              Click to reveal <kbd>Space</kbd>
            </span>
            <span className="hint-touch">Tap to reveal</span>
          </div>
        </div>
        {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- lets you select text without flipping back */}
        <div className="card-face card-back" aria-hidden={!isFlipped} onClick={(e) => e.stopPropagation()}>
          <div className="card-back-header">{card.topic}</div>
          <div className="card-explanation">{card.explanation}</div>
          {card.code && (
            <div className="card-code-block">
              <div className="card-code-header">
                <div className="card-code-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="card-code-lang">{card.language}</div>
              </div>
              <div className="card-code-body">
                <pre>
                  <code
                    className={`hljs language-${card.language}`}
                    dangerouslySetInnerHTML={{ __html: codeHtml }}
                  />
                </pre>
              </div>
            </div>
          )}
          {card.tags && card.tags.length > 0 && (
            <div className="card-tags">
              {card.tags.map((tag) => (
                <span key={tag} className="card-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
