// Windows Notification Utility - notifications.js
// Provides cross-tab Windows notification functionality for Foodie's Delight

/**
 * Request notification permission from the user
 * Should be called on user interaction for best results
 */
function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        console.log('[Notifications] Permission granted');
      } else if (permission === 'denied') {
        console.log('[Notifications] Permission denied');
      }
    });
  }
}

/** 
 * Show a Windows notification
 * @param {string} title - Notification title
 * @param {object} options - Notification options
 *   - body: Notification body text
 *   - tag: Unique identifier (replaces previous notification with same tag)
 *   - requireInteraction: If true, notification stays until user closes it
 *   - badge: URL to badge image
 *   - icon: URL to icon image
 *   - actions: Array of action buttons
 */
function showWindowsNotification(title, options = {}) {
  // Check if browser supports Notification API
  if (!('Notification' in window)) {
    console.warn('[Notifications] Browser does not support Notification API');
    return false;
  }

  console.log('[Notifications] Current permission:', Notification.permission);
  
  // Request permission if not already granted
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: 'images/favicon.svg',
      badge: 'images/favicon.svg',
      tag: options.tag || 'foodie-notification',
      requireInteraction: true,
      ...options
    });
    
    console.log('[Notification Sent]', { title, ...options });
    return notification;
  } else if (Notification.permission === 'default') {
    // Ask for permission and show notification after permission granted
    Notification.requestPermission().then(permission => {
      console.log('[Notifications] Permission result:', permission);
      if (permission === 'granted') {
        const notification = new Notification(title, {
          icon: 'images/favicon.svg',
          badge: 'images/favicon.svg',
          tag: options.tag || 'foodie-notification',
          requireInteraction: true,
          ...options
        });
        console.log('[Notification Sent After Permission]', { title, ...options });
        return notification;
      }
    });
  } else {
    console.log('[Notifications] Permission is denied');
  }
  return false;
}

/**
 * Send a notification via Web Workers to other tabs
 * This allows notifications from one tab to appear on all tabs
 */
function broadcastNotification(title, options = {}) {
  // Send to all windows/tabs via localStorage (cross-tab communication)
  try {
    const notification = {
      title,
      options,
      timestamp: Date.now()
    };
    console.log('[Broadcast] Sending notification to all tabs:', { title, ...options });
    localStorage.setItem('foodie_notification', JSON.stringify(notification));
    // Show in current tab
    showWindowsNotification(title, options);
    // Also show visual notification as fallback
    showToastNotification(title, options);
  } catch (e) {
    console.warn('[Notifications] Could not broadcast notification:', e);
  }
}

/**
 * Show a visual modal notification (styled like order confirmation but non-blocking)
 */
function showToastNotification(title, options = {}) {
  // Create modal container (NO overlay - non-blocking)
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    top: 30px;
    right: 30px;
    background: white;
    border-radius: 12px;
    padding: 20px;
    width: 90%;
    max-width: 380px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    z-index: 99998;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    animation: slideInNotification 0.3s ease-out;
  `;
  
  const bodyText = options.body || '';
  const isSuccess = title.toLowerCase().includes('successful') || title.toLowerCase().includes('success');
  const bodyHTML = bodyText.replace(/\\n/g, '<br>');
  
  modal.innerHTML = `
    <div style="text-align: center;">
      <div style="font-size: 40px; margin-bottom: 10px;">
        ${isSuccess ? '✅' : '📧'}
      </div>
      <h2 style="
        font-size: 20px;
        color: #333;
        margin: 0 0 10px 0;
        font-weight: 600;
      ">${title}</h2>
      <p style="
        color: #666;
        font-size: 13px;
        line-height: 1.5;
        margin: 10px 0 20px 0;
      ">${bodyHTML}</p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <button id="notification-ok-btn" style="
          background: #FF5757;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          flex: 1;
          min-width: 100px;
          transition: background 0.3s;
        ">OK</button>
        ${options.showResend ? `<button id="notification-resend-btn" style="
          background: #007AFF;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          flex: 1;
          min-width: 100px;
          transition: background 0.3s;
        ">Resend Code</button>` : ''}
      </div>
    </div>
  `;
  
  // Add animation styles if not present
  if (!document.getElementById('modal-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'modal-notification-styles';
    style.textContent = `
      @keyframes slideInNotification {
        from {
          transform: translateY(-400px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      @keyframes slideOutNotification {
        from {
          transform: translateY(0);
          opacity: 1;
        }
        to {
          transform: translateY(-400px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(modal);
  console.log('[Modal Notification] Showing:', title);
  
  // Close on button click
  const closeModal = () => {
    modal.style.animation = 'slideOutNotification 0.3s ease-out forwards';
    setTimeout(() => modal.remove(), 300);
  };
  
  const okBtn = modal.querySelector('#notification-ok-btn');
  if (okBtn) {
    okBtn.addEventListener('click', closeModal);
    okBtn.addEventListener('mouseenter', function() {
      this.style.background = '#ff3333';
    });
    okBtn.addEventListener('mouseleave', function() {
      this.style.background = '#FF5757';
    });
  }
  
  const resendBtn = modal.querySelector('#notification-resend-btn');
  if (resendBtn) {
    resendBtn.addEventListener('click', function() {
      console.log('[Notification] Resend code clicked');
      if (typeof options.onResend === 'function') {
        options.onResend();
      }
      closeModal();
    });
    resendBtn.addEventListener('mouseenter', function() {
      this.style.background = '#0051D5';
    });
    resendBtn.addEventListener('mouseleave', function() {
      this.style.background = '#007AFF';
    });
  }
  
  // Auto close after 8 seconds if not clicked
  const autoCloseTimer = setTimeout(closeModal, 8000);
  
  // Clear timer if user closes manually
  const originalRemove = modal.remove.bind(modal);
  modal.remove = function() {
    clearTimeout(autoCloseTimer);
    originalRemove();
  };
}

/**
 * Listen for notifications from other tabs
 */
function initializeNotificationListener() {
  window.addEventListener('storage', function(event) {
    if (event.key === 'foodie_notification' && event.newValue) {
      try {
        const notification = JSON.parse(event.newValue);
        // Show notification if it's recent (within last 5 seconds)
        if (Date.now() - notification.timestamp < 5000) {
          console.log('[Cross-Tab] Received notification from another tab:', notification.title);
          showWindowsNotification(notification.title, notification.options);
          showToastNotification(notification.title, notification.options);
        }
      } catch (e) {
        console.warn('[Notifications] Could not parse notification:', e);
      }
    }
  });
}

// Initialize listener on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    initializeNotificationListener();
    // Request permission on page load
    console.log('[Notifications] Page loaded, requesting permission...');
    requestNotificationPermission();
  });
} else {
  initializeNotificationListener();
  console.log('[Notifications] DOM already loaded, requesting permission...');
  requestNotificationPermission();
}

// Request permission on any user interaction
document.addEventListener('click', function() {
  console.log('[Notifications] User clicked, checking permission status...');
  requestNotificationPermission();
}, { once: false });

// Add a debug function to check status
window.checkNotificationStatus = function() {
  if ('Notification' in window) {
    console.log('[Notifications Debug]', {
      supported: true,
      permission: Notification.permission,
      message: Notification.permission === 'granted' ? '✅ Notifications enabled' : 
               Notification.permission === 'denied' ? '❌ Notifications blocked' :
               '⚠️ Click anywhere to enable notifications'
    });
  } else {
    console.log('[Notifications Debug] Notifications not supported in this browser');
  }
};

// Check status on load
checkNotificationStatus();
