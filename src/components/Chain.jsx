import React, { useState } from 'react';

export default function Chain({ stages }) {
  const [current, setCurrent] = useState(0);
  const last = stages.length - 1;

  return (
    <div className="chain">
      <ol className="chain__list">
        {stages.map((stage, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'upcoming';
          return (
            <li key={stage}>
              <button
                type="button"
                className={`chain__stage chain__stage--${state}`}
                onClick={() => setCurrent(i)}
                aria-current={i === current ? 'step' : undefined}
              >
                <span className="chain__num">
                  {String(i + 1).padStart(2, '0')}
                  <span className="chain__marker" aria-hidden="true" />
                </span>
                <span className="chain__name">{stage}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="chain__controls">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
        >
          Previous stage
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => setCurrent((c) => Math.min(last, c + 1))}
          disabled={current === last}
        >
          Next stage
        </button>
      </div>

      <p className="chain__note">
        Two orderings carry the design. Quality before everything, because a blurred face is not a
        face. Feed before identity, because a frozen camera can produce any score you like.
      </p>
    </div>
  );
}
