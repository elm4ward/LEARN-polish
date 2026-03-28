// Toast notification system

let activeToast = null;

export function show(message, type = 'info', duration = 2000) {
  // Remove existing toast
  if (activeToast) {
    activeToast.remove();
    activeToast = null;
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  activeToast = toast;

  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
      if (activeToast === toast) activeToast = null;
    }, 300);
  }, duration);
}

export function success(msg) { show(msg, 'success'); }
export function error(msg) { show(msg, 'error'); }
export function info(msg) { show(msg, 'info'); }
export function xp(amount) { show(`+${amount} XP`, 'xp', 1500); }
