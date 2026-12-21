import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username must be at most 20 characters'],
      match: [
        /^[a-zA-Z0-9_]+$/,
        'Username may only contain letters, numbers, and underscores',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      // Excluded from queries by default so password hashes are never accidentally leaked.
      select: false,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: null,
    },
    followers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    following: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
  },
  {
    collection: 'users',
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);

// Explicit indexes required by the data model (email & username already unique).
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });

// Hash password only when modified so unrelated updates never re-hash the hash.
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Compare a plaintext candidate password against the stored bcrypt hash.
 * Caller must explicitly select `+password` when querying the user.
 */
userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Ensure serialized user objects never include sensitive internals.
userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    username: this.username,
    email: this.email,
    avatarUrl: this.avatarUrl || null,
    followersCount: Array.isArray(this.followers) ? this.followers.length : 0,
    followingCount: Array.isArray(this.following) ? this.following.length : 0,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);

export default User;
