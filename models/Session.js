const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    sessionToken: {
      type: String,
      required: true,
      unique: true
    },
    refreshToken: {
      type: String,
      required: true
    },
    userAgent: {
      type: String,
      default: 'unknown'
    },
    ipAddress: {
      type: String,
      default: 'unknown'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastActivityAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

sessionSchema.methods.toSafeObject = function () {
  return {
    sessionToken: this.sessionToken,
    userAgent: this.userAgent,
    ipAddress: this.ipAddress,
    isActive: this.isActive,
    lastActivityAt: this.lastActivityAt,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt
  };
};

module.exports = mongoose.model('Session', sessionSchema);
