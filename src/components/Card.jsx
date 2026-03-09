import React, { useEffect, useRef } from 'react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import php from 'highlight.js/lib/languages/php';
import go from 'highlight.js/lib/languages/go';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('php', php);
hljs.registerLanguage('go', go);

export default function Card({ card, isFlipped, onFlip }) {
  const codeRef = useRef(null);

  useEffect(() => {
    if (isFlipped && codeRef.current) {
      codeRef.current.removeAttribute('data-highlighted');
      hljs.highlightElement(codeRef.current);
    }
  }, [isFlipped, card.id]);

  return (
    <div className="card-container" onClick={onFlip}>
      <div className={`card-flipper ${isFlipped ? 'flipped' : ''}`}>
        <div className="card-face card-front">
          <div className="card-front-label">{card.category}</div>
          <div className="card-front-topic">{card.topic}</div>
          <div className="card-front-hint">{card.front}</div>
          <div className="card-flip-prompt">
            Click to reveal <kbd>Space</kbd>
          </div>
        </div>
        <div className="card-face card-back" onClick={(e) => e.stopPropagation()}>
          <div className="card-back-header">{card.topic}</div>
          <div className="card-explanation">{card.explanation}</div>
          {card.code && (
            <div className="card-code-block">
              <div className="card-code-header">
                <div className="card-code-dots">
                  <span /><span /><span />
                </div>
                <div className="card-code-lang">{card.language}</div>
              </div>
              <div className="card-code-body">
                <pre>
                  <code ref={codeRef} className={`language-${card.language}`}>
                    {card.code}
                  </code>
                </pre>
              </div>
            </div>
          )}
          {card.tags && card.tags.length > 0 && (
            <div className="card-tags">
              {card.tags.map((tag) => (
                <span key={tag} className="card-tag">#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
