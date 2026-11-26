import { useState } from 'react';

/** 6 boxes for an authenticator code. One real (invisible) input on top keeps paste, autofill and backspace working. */
export default function CodeBoxes({ id, name, onDone }) {
  const [value, setValue] = useState('');
  return (
    <div className="code-boxes">
      <input id={id} name={name} value={value} inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" required={!!name} autoFocus
        onClick={(e) => e.target.setSelectionRange(value.length === 6 ? 0 : 6, 6) /* full code: select it all so typing replaces it; else caret to the end */}
        onChange={(e) => {
          const input = e.target;
          const digits = input.value.replace(/\D/g, '').slice(0, 6); // digits only; a pasted "123 456" still fits
          setValue(digits);
          if (digits.length === 6 && digits !== value) { // a 7th key leaves the code unchanged: don't send the same code again
            onDone(digits, input);
            setTimeout(() => input.select()); // after a wrong code, typing the next one replaces it
          }
        }} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} aria-hidden="true" className={i === Math.min(value.length, 5) ? 'active' : ''}>{value[i]}</span>
      ))}
    </div>
  );
}
