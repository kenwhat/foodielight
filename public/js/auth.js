// Authentication Module - auth.js
// Handles user registration, email verification, and login with MongoDB Backend

const API_BASE_URL = 'http://localhost:5000/api';

// Get all registered users from localStorage (fallback)
function getRegisteredUsers() {
  return JSON.parse(localStorage.getItem('registeredUsers')) || {};
}

// Save registered users to localStorage (fallback)
function saveRegisteredUsers(users) {
  localStorage.setItem('registeredUsers', JSON.stringify(users));
}

// Get pending verifications (users waiting for email confirmation)
function getPendingVerifications() {
  return JSON.parse(localStorage.getItem('pendingVerifications')) || {};
}

// Save pending verifications
function savePendingVerifications(pending) {
  localStorage.setItem('pendingVerifications', JSON.stringify(pending));
}

// Product images mapping (relative paths for browser)
const productImages = {
  'Cheeseburger': 'images/cheeseburger.png',
  'French Fries': 'images/frenchfries.jpg',
  'Spaghetti': 'images/spaghetti.png',
  'Chicken Wings': 'images/ChickenWings.jpg',
  'Chicken Nuggets': 'images/chickennuggets.jpg',
  'Chicken Bucket': 'images/chickenbuckkett.png',
  'Coca-Cola': 'images/coke.png',
  'Sprite': 'images/sprite.png',
  'Royal': 'images/royal.png',
  'Mountain Dew': 'images/mountaindew.png',
  '7Up': 'images/7Up.png',
  'Blue Lemonade': 'images/bluelemonade.png'
};

// Modal control functions
window.showLoginModal = function() {
  const loginModal = document.getElementById('loginModal');
  if (loginModal) {
    loginModal.classList.add('show');
  }
};

window.closeLoginModal = function() {
  const loginModal = document.getElementById('loginModal');
  if (loginModal) {
    loginModal.classList.remove('show');
  }
  const loginError = document.getElementById('loginError');
  if (loginError) loginError.textContent = '';
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.reset();
};

window.showRegisterModal = function() {
  const registerModal = document.getElementById('registerModal');
  if (registerModal) {
    registerModal.classList.add('show');
  }
};

window.closeRegisterModal = function() {
  const registerModal = document.getElementById('registerModal');
  if (registerModal) {
    registerModal.classList.remove('show');
  }
  const registerError = document.getElementById('registerError');
  if (registerError) registerError.textContent = '';
  const registerSuccess = document.getElementById('registerSuccess');
  if (registerSuccess) registerSuccess.textContent = '';
  const registerForm = document.getElementById('registerForm');
  if (registerForm) registerForm.reset();
};

window.switchToLogin = function() {
  closeRegisterModal();
  closeForgotPasswordModal();
  showLoginModal();
};

window.switchToRegister = function() {
  closeLoginModal();
  showRegisterModal();
};

// Update authentication UI based on login state
window.updateAuthUI = function() {
  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user');
  const authContainer = document.getElementById('authContainer');
  const userContainer = document.getElementById('userContainer');
  const userGreeting = document.getElementById('userGreeting');

  console.log('[updateAuthUI] Called - Token exists:', !!token, 'User JSON:', !!userJson);

  if (!authContainer || !userContainer) {
    console.log('[updateAuthUI] Containers not found');
    return;
  }

  if (token && userJson) {
    // User is logged in
    try {
      const user = JSON.parse(userJson);
      console.log('[updateAuthUI] User data:', { firstName: user.firstName, surname: user.surname, fullName: user.fullName });
      
      authContainer.style.display = 'none';
      userContainer.style.display = 'flex';
      
      // Always construct display name from firstName and surname for freshest data
      // This ensures we always show the latest updated name, not a cached fullName
      let displayName = '';
      if (user.firstName && user.surname) {
        displayName = `${user.firstName} ${user.surname}`.trim();
      } else if (user.fullName) {
        displayName = user.fullName;
      } else if (user.name) {
        displayName = user.name;
      }
      
      console.log('[updateAuthUI] Display name:', displayName);
      
      if (userGreeting) {
        userGreeting.textContent = displayName;
        console.log('[updateAuthUI] Updated userGreeting to:', userGreeting.textContent);
      } else {
        console.log('[updateAuthUI] userGreeting element not found');
      }
    } catch (e) {
      console.error('Failed to parse user data:', e);
    }
  } else {
    console.log('[updateAuthUI] No token or user data');
    authContainer.style.display = 'flex';
    userContainer.style.display = 'none';
  }
};

// Logout function
window.handleLogout = async function() {
  if (confirm('Are you sure you want to logout?')) {
    try {
      const token = localStorage.getItem('token');
      
      // Call logout API endpoint to track logout in database
      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    }

    // Save cart before clearing user data
    const cart = localStorage.getItem('cart');
    
    // Clear user session but keep cart
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Restore cart if it existed
    if (cart) {
      localStorage.setItem('cart', cart);
    }
    
    updateAuthUI();
    // Refresh reviews UI if it exists
    if (typeof window.refreshReviewsUI === 'function') {
      window.refreshReviewsUI();
    }
    // Update user info on about page if displayed
    if (typeof window.displayUserInfo === 'function') {
      window.displayUserInfo();
    }
    // Display order history if on orders page
    if (typeof window.displayOrderHistory === 'function') {
      window.displayOrderHistory();
    }
    // Update cart UI
    if (typeof window.loadCart === 'function') {
      window.loadCart();
    }
    if (typeof window.updateCart === 'function') {
      window.updateCart();
    }
    if (typeof window.updateButtonStates === 'function') {
      window.updateButtonStates();
    }
  }
};

// Show modal for email verification
window.showVerificationModal = function(email, userData) {
  const modal = document.createElement('div');
  modal.id = 'verificationModal';
  modal.className = 'modal show';
  modal.style.cssText = 'display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 3000; align-items: center; justify-content: center;';
  
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 450px; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);">
      <h2 style="margin: 0 0 20px 0; color: #333; font-size: 1.5rem; text-align: center;">Email Verification</h2>
      
      <p style="color: #666; margin: 0 0 10px 0; font-size: 0.95rem; text-align: center;">
        A verification code has been sent to<br>
        <strong style="color: #333;">${email}</strong>
      </p>
      
      <p style="color: #999; font-size: 0.85rem; text-align: center; margin: 15px 0;">
        For demo purposes, use code: <strong style="color: #FF5757; font-size: 1rem;">123456</strong>
      </p>
      
      <form id="verificationForm" style="margin-top: 25px;">
        <div class="form-group" style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #333;">Enter Verification Code:</label>
          <input type="text" id="verificationCode" placeholder="123456" required style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 1rem; text-align: center; letter-spacing: 2px; box-sizing: border-box;">
        </div>
        
        <div id="verificationError" class="form-error" style="color: #c33; font-size: 0.9rem; margin-bottom: 15px; text-align: center;"></div>
        
        <button type="submit" class="submit-btn" style="width: 100%; padding: 12px; background: #FF5757; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 1rem; margin-bottom: 10px;">Verify Email</button>
        
        <button type="button" class="submit-btn" style="width: 100%; padding: 12px; background: #999; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 1rem;" onclick="closeVerificationModal()">Cancel</button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('verificationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('verificationCode').value;
    const errorDiv = document.getElementById('verificationError');
    
    if (code === '123456') {
      // Show success message
      const successDiv = document.createElement('div');
      successDiv.style.cssText = 'color: #4caf50; font-size: 1rem; text-align: center; margin-bottom: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;';
      successDiv.innerHTML = '<i class="fas fa-check-circle"></i> <span>Email verified successfully!</span>';
      errorDiv.parentNode.insertBefore(successDiv, errorDiv);
      
      // Disable form
      document.getElementById('verificationForm').style.opacity = '0.6';
      document.getElementById('verificationForm').style.pointerEvents = 'none';
      
      // Close modal after 2 seconds
      setTimeout(() => {
        closeVerificationModal();
        showLoginModal();
        alert('✅ Registration successful! You can now login with your email and password.');
      }, 2000);
    } else {
      errorDiv.textContent = 'Invalid verification code. Please try again.';
    }
  });
};


// Close verification modal
window.closeVerificationModal = function() {
  const modal = document.getElementById('verificationModal');
  if (modal) {
    modal.remove();
  }
};

// Register function with email verification
window.handleRegister = async function() {
  // Get all form fields
  const firstName = document.getElementById('registerFirstName').value;
  const middleInitial = document.getElementById('registerMiddleInitial').value;
  const surname = document.getElementById('registerSurname').value;
  const email = document.getElementById('registerEmail').value;
  const phone = document.getElementById('registerPhone').value;
  const dob = document.getElementById('registerDOB').value;
  const address = document.getElementById('registerAddress').value;
  const city = document.getElementById('registerCity').value;
  const zip = document.getElementById('registerZip').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  const errorDiv = document.getElementById('registerError');
  const successDiv = document.getElementById('registerSuccess');

  // Clear previous messages
    if (errorDiv) errorDiv.textContent = '';
    if (successDiv) successDiv.textContent = '';

  // Validation - check required fields
  if (!firstName || !surname || !email || !password || !confirmPassword) {
      if (errorDiv) errorDiv.textContent = 'Please fill in all required fields (First Name, Surname, Email, Password)';
    return;
  }

  if (password.length < 6) {
      if (errorDiv) errorDiv.textContent = 'Password must be at least 6 characters';
    return;
  }

  if (password !== confirmPassword) {
      if (errorDiv) errorDiv.textContent = 'Passwords do not match';
    return;
  }

  if (!email.includes('@')) {
      if (errorDiv) errorDiv.textContent = 'Please enter a valid email address';
    return;
  }

  try {
    // Call MongoDB backend
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName,
        middleInitial,
        surname,
        email,
        password,
        confirmPassword,
        phone,
        dob,
        address,
        city,
        zip
      })
    });

    const data = await response.json();

    if (!response.ok) {
      if (errorDiv) errorDiv.textContent = `❌ ${data.error || 'Registration failed'}`;
      return;
    }

    // Registration successful - show email verification modal
    closeRegisterModal();
    
    // Show Windows notification for registration across all tabs
    broadcastNotification('Registration Successful', {
      body: `Welcome ${firstName}! Check your email for verification details.`,
      tag: 'registration-success',
      requireInteraction: true
    });
    
    showVerificationModal(email, {
      firstName,
      middleInitial,
      surname,
      email,
      phone,
      dob,
      address,
      city,
      zip
    });

  } catch (error) {
    console.error('Registration error:', error);
    if (errorDiv) errorDiv.textContent = `❌ Registration failed: ${error.message}`;
  }
};

// Login function with validation
window.handleLogin = async function() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errorDiv = document.getElementById('loginError');

  // Clear previous errors
    if (errorDiv) errorDiv.textContent = '';

  // Validation
  if (!email || !password) {
      if (errorDiv) errorDiv.textContent = 'Please enter email and password';
    return;
  }

  try {
    // Call MongoDB backend
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      if (errorDiv) errorDiv.textContent = `❌ ${data.error || 'Login failed'}`;
      return;
    }

    // Login successful
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    // Notify login event
    const displayName = data.user.fullName || (data.user.firstName && data.user.surname ? `${data.user.firstName} ${data.user.surname}` : data.user.email);
    
    // Show Windows notification for successful login
    showWindowsNotification('Login Successful', {
      body: `Welcome back, ${displayName}!`,
      tag: 'login-success'
    });
    
    if (typeof window.notifyLogin === 'function') {
      window.notifyLogin(displayName);
    }

    closeLoginModal();
    updateAuthUI();
    // Refresh reviews UI if it exists
    if (typeof window.refreshReviewsUI === 'function') {
      window.refreshReviewsUI();
    }
    // Update user info on about page if displayed
    if (typeof window.displayUserInfo === 'function') {
      window.displayUserInfo();
    }
    // Display order history if on orders page
    if (typeof window.displayOrderHistory === 'function') {
      window.displayOrderHistory();
    }
    // Merge any guest cart into the user's cart
    try { if (typeof window.mergeGuestCartToUser === 'function') window.mergeGuestCartToUser(); } catch(e) { console.error('mergeGuestCartToUser error', e); }
  } catch (error) {
    console.error('Login error:', error);
    if (errorDiv) errorDiv.textContent = `❌ Login failed: ${error.message}`;
  }
};

// Helper: check if an email is already registered
function isUserRegistered(email) {
  const users = getRegisteredUsers();
  return !!users[email];
}

// Helper: get user info by email
function getUserInfo(email) {
  const users = getRegisteredUsers();
  return users[email] || null;
}

// Ensure login state is preserved across tabs
function preserveLoginState() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  if (token && user) {
    updateAuthUI();
  }
}

// Call preserveLoginState on page load
document.addEventListener('DOMContentLoaded', () => {
  preserveLoginState();

  // Update UI to reflect current auth state
  updateAuthUI();

  // Attach register form handler
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleRegister();
    });
  }

  // Attach login form handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleLogin();
    });
  }
});

// Export for use in other files
window.authModule = {
  getRegisteredUsers,
  isUserRegistered,
  getUserInfo,
  getPendingVerifications
};

// Listen for storage changes from other tabs - this ONLY fires for changes from OTHER tabs, not same tab
window.addEventListener('storage', function(event) {
  console.log('[Storage Event] FIRED! Key:', event.key);
  console.log('[Storage Event] Event details:', { 
    key: event.key,
    oldValueLength: event.oldValue?.length,
    newValueLength: event.newValue?.length,
    url: event.url
  });
  
  if (event.key === 'user') {
    console.log('[Storage Event] USER data changed from another tab!');
    const newUser = JSON.parse(event.newValue || '{}');
    console.log('[Storage Event] New user data:', { 
      firstName: newUser.firstName,
      surname: newUser.surname
    });
    updateAuthUI();
  }
});

// Also check for changes when page regains focus (tab is clicked)
window.addEventListener('focus', function() {
  console.log('[Window Focus] Page regained focus - checking for profile updates');
  updateAuthUI();
});
// Forgot Password Functions
window.switchToForgotPassword = function() {
  closeLoginModal();
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) {
    modal.classList.add('show');
  }
  const step1 = document.getElementById('forgotPasswordStep1');
  const step2 = document.getElementById('forgotPasswordStep2');
  if (step1) step1.style.display = 'block';
  if (step2) step2.style.display = 'none';
  const email = document.getElementById('forgotPasswordEmail');
  if (email) email.value = '';
  const resetCode = document.getElementById('resetCode');
  if (resetCode) resetCode.value = '';
  const newPassword = document.getElementById('newPassword');
  if (newPassword) newPassword.value = '';
  const confirmPassword = document.getElementById('confirmNewPassword');
  if (confirmPassword) confirmPassword.value = '';
  const errorDiv = document.getElementById('forgotPasswordError');
  if (errorDiv) errorDiv.textContent = '';
  const errorDiv2 = document.getElementById('forgotPasswordError2');
  if (errorDiv2) errorDiv2.textContent = '';
};

window.closeForgotPasswordModal = function() {
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) {
    modal.classList.remove('show');
  }
};

// Handle resend code button click
window.handleResendCode = async function() {
  const email = document.getElementById('forgotPasswordEmail').value;
  const errorDiv = document.getElementById('forgotPasswordError');
  
  if (!email) {
    errorDiv.textContent = 'Please enter your email address first';
    errorDiv.style.color = '#c33';
    return;
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errorDiv.textContent = 'Please enter a valid email address';
    errorDiv.style.color = '#c33';
    return;
  }

  errorDiv.style.color = '#666';
  errorDiv.textContent = 'Resending code...';

  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.style.color = '#c33';
      errorDiv.textContent = `❌ ${data.error || 'Failed to resend code'}`;
      return;
    }

    // Success - show resend confirmation
    errorDiv.textContent = '';
    errorDiv.style.color = '#4caf50';
    const demoCode = data.demoCode || '123456';
    console.log(`📧 Demo Reset Code (Resent): ${demoCode}`);
    errorDiv.innerHTML = `✅ Code resent! <br><strong style="font-size: 0.95rem; color: #ff7777;">👉 Check Console for Demo Code</strong>`;
    
    // Show notification for resend
    broadcastNotification('Code Resent Successfully', {
      body: `Your new demo reset code is: ${demoCode}\n\nCheck your console for more details.`,
      tag: 'password-reset-resend',
      requireInteraction: true
    });

  } catch (error) {
    console.error('Resend code error:', error);
    errorDiv.style.color = '#c33';
    errorDiv.textContent = `❌ Error: ${error.message}`;
  }
};

// Handle resend code button click in Step 2
window.handleResendCodeStep2 = async function() {
  const email = document.getElementById('forgotPasswordEmail').value;
  const errorDiv = document.getElementById('forgotPasswordError2');
  
  if (!email) {
    errorDiv.textContent = 'Email is missing. Please go back and send reset link again.';
    errorDiv.style.color = '#c33';
    return;
  }

  errorDiv.style.color = '#666';
  errorDiv.textContent = 'Resending code...';

  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.style.color = '#c33';
      errorDiv.textContent = `❌ ${data.error || 'Failed to resend code'}`;
      return;
    }

    // Success - show resend confirmation
    errorDiv.textContent = '';
    errorDiv.style.color = '#4caf50';
    const demoCode = data.demoCode || '123456';
    console.log(`📧 Demo Reset Code (Resent): ${demoCode}`);
    errorDiv.innerHTML = `✅ Code resent! <br><strong style="font-size: 0.95rem; color: #ff7777;">👉 Check Console for Demo Code</strong>`;
    
    // Clear the reset code field
    document.getElementById('resetCode').value = '';
    
    // Show notification for resend
    broadcastNotification('Code Resent Successfully', {
      body: `Your new demo reset code is: ${demoCode}\n\nCheck your console for more details.`,
      tag: 'password-reset-resend-step2',
      requireInteraction: true
    });

  } catch (error) {
    console.error('Resend code error:', error);
    errorDiv.style.color = '#c33';
    errorDiv.textContent = `❌ Error: ${error.message}`;
  }
};

window.handleForgotPasswordStep1 = async function() {
  const email = document.getElementById('forgotPasswordEmail').value;
  const errorDiv = document.getElementById('forgotPasswordError');
  errorDiv.textContent = '';
  errorDiv.style.color = '#c33';

  if (!email) {
    errorDiv.textContent = 'Please enter your email address';
    return;
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errorDiv.textContent = 'Please enter a valid email address';
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    // Check if response is valid JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('Response is not JSON:', response.status, contentType);
      errorDiv.textContent = '❌ Server error. Please try again later.';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      errorDiv.style.color = '#c33';
      errorDiv.textContent = `❌ ${data.error || 'Failed to send reset link'}`;
      console.log('[FORGOT PASSWORD] User not registered:', email);
      return;
    }

    // Success - only registered users can proceed
    errorDiv.textContent = '';
    errorDiv.style.color = '#4caf50';
    const demoCode = data.demoCode || '123456';
    console.log(`📧 Demo Reset Code: ${demoCode}`);
    console.log(`✅ [REGISTERED USER] ${email} can proceed with password reset`);
    errorDiv.innerHTML = `✅ Reset code sent! <br><strong style="font-size: 0.95rem; color: #ff7777;">👉 Check Console for Demo Code</strong>`;
    
    // Show Windows notification with demo code across all tabs
    console.log('[AUTH] Broadcasting password reset notification...');
    broadcastNotification('Password Reset Code Sent', {
      body: `Your demo reset code is: ${demoCode}\n\nCheck your console for more details.`,
      tag: 'password-reset',
      requireInteraction: true,
      showResend: true,
      onResend: function() {
        console.log('[AUTH] User clicked resend code');
        // Reset the form to allow resending
        document.getElementById('forgotPasswordEmail').value = email;
        document.getElementById('forgotPasswordStep1').style.display = 'block';
        document.getElementById('forgotPasswordStep2').style.display = 'none';
        // Call the step 1 handler again to resend
        setTimeout(() => handleForgotPasswordStep1(), 300);
      }
    });
    
    setTimeout(() => {
      document.getElementById('forgotPasswordStep1').style.display = 'none';
      document.getElementById('forgotPasswordStep2').style.display = 'block';
      document.getElementById('resetCode').focus();
    }, 1500);
  } catch (error) {
    console.error('Forgot password error:', error);
    errorDiv.style.color = '#c33';
    errorDiv.textContent = `❌ Error: ${error.message}`;
  }
};

window.handleForgotPasswordStep2 = async function() {
  const email = document.getElementById('forgotPasswordEmail').value;
  const resetCode = document.getElementById('resetCode').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmNewPassword = document.getElementById('confirmNewPassword').value;
  const errorDiv = document.getElementById('forgotPasswordError2');
  errorDiv.textContent = '';

  // Validation
  if (!resetCode || !newPassword || !confirmNewPassword) {
    errorDiv.textContent = 'Please fill in all fields';
    errorDiv.style.color = '#c33';
    return;
  }

  if (!email) {
    errorDiv.textContent = 'Email is missing. Please go back and send reset link again.';
    errorDiv.style.color = '#c33';
    return;
  }

  if (newPassword.length < 6) {
    errorDiv.textContent = 'Password must be at least 6 characters';
    errorDiv.style.color = '#c33';
    return;
  }

  if (newPassword !== confirmNewPassword) {
    errorDiv.textContent = 'Passwords do not match';
    errorDiv.style.color = '#c33';
    return;
  }

  try {
    console.log('Sending reset password request:', { email, resetCode: resetCode.trim(), newPassword: '***' });
    
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: email.trim(), resetCode: resetCode.trim(), newPassword })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Reset password error:', data);
      errorDiv.textContent = `❌ ${data.error || 'Failed to reset password'}`;
      errorDiv.style.color = '#c33';
      return;
    }

    // Success
    errorDiv.style.color = '#4caf50';
    errorDiv.textContent = '✅ Password reset successfully! Redirecting to login...';
    
    // Show Windows notification for successful password reset
    showWindowsNotification('Password Reset Successful', {
      body: 'Your password has been successfully reset. Redirecting to login...',
      tag: 'password-reset-success'
    });
    
    setTimeout(() => {
      closeForgotPasswordModal();
      showLoginModal();
      document.getElementById('loginEmail').value = email;
      document.getElementById('loginPassword').value = '';
    }, 2000);
  } catch (error) {
    console.error('Password reset error:', error);
    errorDiv.textContent = `❌ Error: ${error.message}`;
    errorDiv.style.color = '#c33';
  }
};

// Initialize modals on page load - ensure they exist and are properly styled
function initializeModals() {
  const modals = ['loginModal', 'registerModal', 'forgotPasswordModal'];
  modals.forEach(modalId => {
    const modal = document.getElementById(modalId);
    if (modal) {
      // Ensure proper initial state - remove show class
      modal.classList.remove('show');
    }
  });
}

// Setup modal close on outside click
document.addEventListener('DOMContentLoaded', function() {
  // Initialize modals first
  initializeModals();
  
  // Close login modal when clicking outside
  document.addEventListener('click', function(event) {
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    const forgotModal = document.getElementById('forgotPasswordModal');
    
    if (loginModal && event.target === loginModal) {
      closeLoginModal();
    }
    if (registerModal && event.target === registerModal) {
      closeRegisterModal();
    }
    if (forgotModal && event.target === forgotModal) {
      closeForgotPasswordModal();
    }
  });
});

// Also run on immediate script load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeModals);
} else {
  setTimeout(initializeModals, 100);
}