import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Styles – order matters: variables → global → responsive overrides
import './styles/variables.css';
import './styles/global.css';
import './styles/responsive.css';

// Photo protection: block right-click "Save image" and dragging photos off the page
const onImage = (e) => e.target instanceof HTMLImageElement && e.preventDefault();
document.addEventListener('contextmenu', onImage);
document.addEventListener('dragstart', onImage);

// Screenshot shield (computers only): blur photos when screenshot keys are pressed
// (PrtSc, Windows key for Win+Shift+S, Cmd+Shift on Mac) or when the page loses focus.
const root = document.documentElement;
const shieldOn = () => root.classList.add('shield');
const shieldOff = () => root.classList.remove('shield');
document.addEventListener('keydown', (e) => {
  if (e.key === 'PrintScreen' || e.key === 'Meta' || e.key === 'OS' || (e.metaKey && e.shiftKey)) shieldOn();
});
document.addEventListener('keyup', (e) => {
  if (e.key === 'PrintScreen') {
    navigator.clipboard?.writeText('').catch(() => {});
    setTimeout(shieldOff, 1500);
  }
});
window.addEventListener('blur', shieldOn);
window.addEventListener('focus', shieldOff);
document.addEventListener('pointerdown', shieldOff);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
