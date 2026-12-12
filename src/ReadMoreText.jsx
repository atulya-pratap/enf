import React, { useState } from 'react';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

export default function ReadMoreText({
  text,
  maxWords = 60,
  className = '',
  style,
  prefix = '',
  suffix = '',
}) {
  const [expanded, setExpanded] = useState(false);
  const raw = clean(text);
  if (!raw) return null;

  const words = raw.split(/\s+/);
  const isLong = words.length > maxWords;
  const shown = isLong && !expanded ? `${words.slice(0, maxWords).join(' ')}…` : raw;

  return (
    <p className={className || undefined} style={style}>
      {prefix}
      {shown}
      {suffix}
      {isLong && (
        <>
          {' '}
          <button
            type="button"
            className="sp-read-more"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((v) => !v);
            }}
          >
            {expanded ? 'show less' : 'read full'}
          </button>
        </>
      )}
    </p>
  );
}
