const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  middleInitial: {
    type: String,
    trim: true
  },
  surname: {
    type: String,
    required: true,
    trim: true
  },
  fullName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: /.+\@.+\..+/
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    trim: true
  },
  dob: {
    type: Date,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  zip: {
    type: String,
    trim: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  resetCode: {
    type: String,
    default: null
  },
  resetCodeExpiry: {
    type: Date,
    default: null
  },
  registeredAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: null
  },
  lastLogout: {
    type: Date,
    default: null
  },
  isOnline: {
    type: Boolean,
    default: false
  }
}, { 
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual fields for formatted dates
userSchema.virtual('lastLoginFormatted').get(function() {
  if (!this.lastLogin) return 'Never';
  return new Date(this.lastLogin).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
});

userSchema.virtual('lastLogoutFormatted').get(function() {
  if (!this.lastLogout) return 'Not logged out';
  return new Date(this.lastLogout).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
});

userSchema.virtual('registeredAtFormatted').get(function() {
  if (!this.registeredAt) return 'N/A';
  return new Date(this.registeredAt).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

// Hide password in JSON output and format timestamps
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  
  // Format timestamps to readable format (e.g., "Dec 6, 2025 3:45:30 PM")
  if (obj.registeredAt) {
    obj.registeredAt = new Date(obj.registeredAt).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }
  
  if (obj.updatedAt) {
    obj.updatedAt = new Date(obj.updatedAt).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }
  
  if (obj.lastLogin) {
    obj.lastLogin = new Date(obj.lastLogin).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }
  
  if (obj.lastLogout) {
    obj.lastLogout = new Date(obj.lastLogout).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }
  
  if (obj.dob) {
    obj.dob = new Date(obj.dob).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour12: true
    });
  }
  
  return obj;
};

module.exports = mongoose.model('User', userSchema);
