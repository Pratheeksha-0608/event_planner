// Dynamic colours are applied with INLINE STYLES (Unit V: inline styling).
// The colours themselves live in styles/tokens.css as CSS variables.
export const priorityStyle = (priority) => {
  const key = String(priority).toLowerCase(); // high | medium | low
  return { color: `var(--${key})`, background: `var(--${key}-soft)` };
};

export const priorityColor = (priority) => `var(--${String(priority).toLowerCase()})`;
