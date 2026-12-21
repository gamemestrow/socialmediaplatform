import mongoose from 'mongoose';

const likeSubSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const commentSubSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
  },
  text: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
    maxlength: [500, 'Comment must be at most 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const postSchema = new mongoose.Schema(
  {
    // Denormalized author snapshot so the public feed requires zero $lookup joins.
    author: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      username: {
        type: String,
        required: true,
        trim: true,
      },
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Post text must be at most 2000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: null,
    },
    likes: {
      type: [likeSubSchema],
      default: [],
    },
    comments: {
      type: [commentSubSchema],
      default: [],
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    collection: 'posts',
    timestamps: true,
    versionKey: false,
  }
);

// Server-side invariant: a post must contain text, an image, or both.
postSchema.pre('validate', function ensurePostContent(next) {
  const hasText = typeof this.text === 'string' && this.text.trim().length > 0;
  const hasImage = typeof this.imageUrl === 'string' && this.imageUrl.trim().length > 0;
  if (!hasText && !hasImage) {
    this.invalidate('text', 'A post must include text, an image, or both.');
  }
  next();
});

// Compound indexes tailored to the three feed sort orders + cursor tie-breakers.
postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ likesCount: -1, createdAt: -1, _id: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1, _id: -1 });
// Supports Profile page filtering by author.
postSchema.index({ 'author.userId': 1, createdAt: -1, _id: -1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
