const mongoose = require('mongoose');

const oauthClientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    clientId: {
      type: String,
      required: true,
      unique: true
    },
    clientSecret: {
      type: String,
      required: true
    },
    redirectUris: {
      type: [String],
      required: true,
      validate: {
        validator: (uris) => Array.isArray(uris) && uris.length > 0,
        message: 'At least one redirect URI is required'
      }
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

oauthClientSchema.methods.isValidRedirectUri = function (uri) {
  return this.redirectUris.includes(uri);
};

module.exports = mongoose.model('OAuthClient', oauthClientSchema);
