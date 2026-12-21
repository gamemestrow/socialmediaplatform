import mongoose from 'mongoose';
import { validateEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Post from '../models/Post.js';

/**
 * Seed 3 demo users and 10 demo posts for local development and reviewer demos.
 * Idempotent: clears existing demo seed records matching these usernames before inserting,
 * or skips if users already exist. Pass `--reset` to wipe both collections first.
 *
 * Usage:
 *   npm run seed
 *   npm run seed -- --reset
 */
const DEMO_USERS = [
  {
    username: 'aarav_dev',
    email: 'aarav@example.com',
    password: 'Password123!',
  },
  {
    username: 'maya_designs',
    email: 'maya@example.com',
    password: 'Password123!',
  },
  {
    username: 'rohan_builds',
    email: 'rohan@example.com',
    password: 'Password123!',
  },
];

const minutesAgo = (mins) => new Date(Date.now() - mins * 60 * 1000);

const runSeed = async () => {
  validateEnv();
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    await Promise.all([User.deleteMany({}), Post.deleteMany({})]);
    console.log('[seed] Cleared existing users and posts.');
  }

  // Ensure each demo user exists (reuse if already present).
  const users = [];
  for (const data of DEMO_USERS) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create(data);
      console.log(`[seed] Created user: ${user.username} (${user.email})`);
    } else {
      console.log(`[seed] Reusing existing user: ${user.username}`);
    }
    users.push(user);
  }

  const [aarav, maya, rohan] = users;

  const existingPostsCount = await Post.countDocuments();
  if (existingPostsCount > 0 && !shouldReset) {
    console.log(`[seed] Found ${existingPostsCount} existing posts. Pass --reset to reseed.`);
    await mongoose.disconnect();
    return;
  }

  const samplePosts = [
    {
      author: { userId: aarav._id, username: aarav.username },
      text: 'Just shipped our new dark-mode feed UI! Switched to cursor-based pagination so scrolling feels instant even with hundreds of posts. #React #MongoDB #WebDev',
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      likes: [
        { userId: maya._id, username: maya.username, createdAt: minutesAgo(12) },
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(8) },
      ],
      comments: [
        {
          userId: maya._id,
          username: maya.username,
          text: 'Love the contrast and spacing on those dark cards!',
          createdAt: minutesAgo(10),
        },
        {
          userId: rohan._id,
          username: rohan.username,
          text: 'Cursor pagination is the way to go. No duplicate items on infinite scroll.',
          createdAt: minutesAgo(6),
        },
      ],
      createdAt: minutesAgo(15),
    },
    {
      author: { userId: maya._id, username: maya.username },
      text: 'Quick UI tip: stick to an 8px spacing scale (4/8/12/16/24/32/48) and limit your card text width. Generous breathing room instantly makes dark themes feel premium. #DesignSystem #UIUX',
      imageUrl: null,
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(42) },
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(35) },
      ],
      comments: [
        {
          userId: aarav._id,
          username: aarav.username,
          text: 'Bookmarking this! The 680px feed container really improved readability.',
          createdAt: minutesAgo(30),
        },
      ],
      createdAt: minutesAgo(50),
    },
    {
      author: { userId: rohan._id, username: rohan.username },
      text: 'Late-night coffee and refactoring Express middleware. Nothing beats clean centralized error handling. #NodeJS #Backend',
      imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
      likes: [
        { userId: maya._id, username: maya.username, createdAt: minutesAgo(95) },
      ],
      comments: [],
      createdAt: minutesAgo(110),
    },
    {
      author: { userId: aarav._id, username: aarav.username },
      text: 'Optimistic UI updates are such a game-changer for social apps. Tapping like should feel instantaneous, then reconcile quietly with MongoDB. #Frontend #Performance',
      imageUrl: null,
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(160) },
        { userId: maya._id, username: maya.username, createdAt: minutesAgo(155) },
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(150) },
      ],
      comments: [
        {
          userId: rohan._id,
          username: rohan.username,
          text: 'Make sure to roll back cleanly on failure too!',
          createdAt: minutesAgo(140),
        },
        {
          userId: maya._id,
          username: maya.username,
          text: 'That subtle heart pop animation makes it feel alive.',
          createdAt: minutesAgo(135),
        },
        {
          userId: aarav._id,
          username: aarav.username,
          text: '100% — rollback + snackbar keeps trust high even on flaky networks.',
          createdAt: minutesAgo(125),
        },
      ],
      createdAt: minutesAgo(180),
    },
    {
      author: { userId: maya._id, username: maya.username },
      text: 'Weekend hike above the clouds to recharge before sprint week starts. #Photography #WeekendVibes',
      imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(260) },
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(240) },
      ],
      comments: [
        {
          userId: rohan._id,
          username: rohan.username,
          text: 'Unreal view! Which trail is this?',
          createdAt: minutesAgo(230),
        },
      ],
      createdAt: minutesAgo(300),
    },
    {
      author: { userId: rohan._id, username: rohan.username },
      text: 'Remember: never write user uploads to disk in containerized hosts like Render. Stream multer memory buffers straight into Cloudinary! #DevOps #Cloudinary',
      imageUrl: null,
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(420) },
      ],
      comments: [],
      createdAt: minutesAgo(450),
    },
    {
      author: { userId: maya._id, username: maya.username },
      text: 'Minimal workspace setup for maximum focus today. #DeskSetup #Minimal',
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(580) },
        { userId: maya._id, username: maya.username, createdAt: minutesAgo(560) },
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(540) },
      ],
      comments: [
        {
          userId: aarav._id,
          username: aarav.username,
          text: 'So crisp!',
          createdAt: minutesAgo(530),
        },
      ],
      createdAt: minutesAgo(620),
    },
    {
      author: { userId: aarav._id, username: aarav.username },
      text: 'Denormalizing author.username on each post kept the feed query super fast with zero $lookup joins. #Database #MongoDB',
      imageUrl: null,
      likes: [
        { userId: rohan._id, username: rohan.username, createdAt: minutesAgo(800) },
      ],
      comments: [
        {
          userId: rohan._id,
          username: rohan.username,
          text: 'Two collections only, clean and predictable!',
          createdAt: minutesAgo(790),
        },
        {
          userId: maya._id,
          username: maya.username,
          text: 'And great compound indexes for sorting by likes and comments.',
          createdAt: minutesAgo(780),
        },
      ],
      createdAt: minutesAgo(840),
    },
    {
      author: { userId: rohan._id, username: rohan.username },
      text: 'Morning espresso before reviewing pull requests. What is everyone building this week? #BuildInPublic',
      imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80',
      likes: [],
      comments: [],
      createdAt: minutesAgo(1020),
    },
    {
      author: { userId: maya._id, username: maya.username },
      text: 'Hello Social! Excited to share design notes, code snippets, and weekend snapshots here. #Welcome',
      imageUrl: null,
      likes: [
        { userId: aarav._id, username: aarav.username, createdAt: minutesAgo(1400) },
      ],
      comments: [
        {
          userId: aarav._id,
          username: aarav.username,
          text: 'Welcome aboard Maya!',
          createdAt: minutesAgo(1390),
        },
      ],
      createdAt: minutesAgo(1440),
    },
  ];

  const postsToInsert = samplePosts.map((post) => ({
    ...post,
    likesCount: post.likes.length,
    commentsCount: post.comments.length,
    updatedAt: post.createdAt,
  }));

  await Post.insertMany(postsToInsert);
  console.log(`[seed] Inserted ${postsToInsert.length} demo posts.`);
  console.log('[seed] Demo login credentials (all users share password: Password123!):');
  DEMO_USERS.forEach((u) => console.log(`  - ${u.email} (@${u.username})`));

  await mongoose.disconnect();
};

runSeed().catch(async (err) => {
  console.error('[seed] Failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
