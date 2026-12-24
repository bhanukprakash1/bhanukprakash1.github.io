const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
}, {threshold: 0.12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Accordion: opening one project automatically closes any other open project
const projectDetails = document.querySelectorAll('.project-card details');
projectDetails.forEach(details => {
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    projectDetails.forEach(other => {
      if (other !== details && other.open) other.open = false;
    });
  });
});

// Client-side output protection deterrents
const toast = document.createElement('div');
toast.className = 'shield-toast';
toast.setAttribute('role', 'status');
toast.setAttribute('aria-live', 'polite');
document.body.appendChild(toast);

let toastTimer;
const showShieldToast = message => {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
};

let shieldTimer;
const flashCaptureShield = (ms = 1800) => {
  document.body.classList.add('capture-shield');
  clearTimeout(shieldTimer);
  shieldTimer = setTimeout(() => {
    if (document.hasFocus() && !document.hidden) {
      document.body.classList.remove('capture-shield');
    }
  }, ms);
};

// Block right-click, drag, and copy on project screenshots
document.querySelectorAll('.project-shot').forEach(shot => {
  shot.addEventListener('contextmenu', e => {
    e.preventDefault();
    showShieldToast('Right-click is disabled on project outputs.');
  });
  shot.addEventListener('dragstart', e => e.preventDefault());
  shot.addEventListener('copy', e => e.preventDefault());
});

// Blur screenshots when window/tab loses focus (deters Snipping Tool / tab-switch capture)
window.addEventListener('blur', () => document.body.classList.add('capture-shield'));
window.addEventListener('focus', () => {
  clearTimeout(shieldTimer);
  document.body.classList.remove('capture-shield');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    document.body.classList.add('capture-shield');
  } else if (document.hasFocus()) {
    document.body.classList.remove('capture-shield');
  }
});

// Deter common capture/save/print/inspect shortcuts
document.addEventListener('keydown', e => {
  const key = e.key?.toLowerCase();
  const ctrl = e.ctrlKey || e.metaKey;

  if (e.key === 'PrintScreen') {
    e.preventDefault();
    flashCaptureShield();
    navigator.clipboard?.writeText('').catch(() => {});
    showShieldToast('Screenshots of project outputs are protected.');
    return;
  }

  if (ctrl && (key === 's' || key === 'p' || key === 'u')) {
    e.preventDefault();
    if (key === 'p') flashCaptureShield();
    showShieldToast('Saving and printing are restricted on this preview.');
    return;
  }

  if (ctrl && e.shiftKey && (key === 's' || key === 'i' || key === 'j' || key === 'c')) {
    e.preventDefault();
    if (key === 's') flashCaptureShield();
    showShieldToast('This shortcut is disabled on project previews.');
    return;
  }

  if (e.key === 'F12') {
    e.preventDefault();
    showShieldToast('Developer shortcut is disabled on this preview.');
  }
});

document.addEventListener('keyup', e => {
  if (e.key === 'PrintScreen') {
    flashCaptureShield();
    navigator.clipboard?.writeText('').catch(() => {});
    showShieldToast('Screenshots of project outputs are protected.');
  }
});
