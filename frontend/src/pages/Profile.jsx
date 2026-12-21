import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import UserAvatar from '../components/UserAvatar';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import EmptyState from '../components/EmptyState';
import { getAuthorStatsApi } from '../api/posts.api';
import { useAuth } from '../hooks/useAuth';
import { useInfiniteFeed } from '../hooks/useInfiniteFeed';
import { usePostActions } from '../hooks/usePostActions';
import { formatJoinDate } from '../utils/timeAgo';

/**
 * Authenticated user's profile page showing account summary, total post count,
 * join date, and a paginated list of their own posts.
 */
const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [postsCount, setPostsCount] = useState(null);

  const {
    posts,
    hasMore,
    isInitialLoading,
    isLoadingMore,
    error,
    sentinelRef,
    loadMore,
    retry,
    updatePost,
  } = useInfiniteFeed({
    sort: 'latest',
    author: user?.id || '',
    limit: 10,
    authKey: user?.id || '',
  });

  const { likingIds, handleToggleLike, handleAddComment } = usePostActions(
    posts,
    updatePost
  );

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    getAuthorStatsApi(user.id)
      .then((data) => {
        if (active) setPostsCount(data.postsCount);
      })
      .catch(() => {
        if (active) setPostsCount(null);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'var(--bg-page)', pb: 8 }}>
      <Navbar />

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 680,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 2, sm: 3 },
        }}
      >
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{
            alignSelf: 'flex-start',
            color: 'var(--text-secondary)',
            px: 1.5,
            minHeight: 40,
            '&:hover': { color: 'var(--text-primary)', backgroundColor: 'var(--bg-raised)' },
          }}
        >
          Back to Feed
        </Button>

        {/* Profile header card */}
        <Paper
          elevation={0}
          sx={{
            overflow: 'hidden',
            borderRadius: '20px',
          }}
        >
          <Box
            sx={{
              height: 92,
              background: 'var(--grad-header)',
              borderBottom: '1px solid var(--border)',
            }}
          />
          <Box sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2.5, sm: 3 } }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'flex-end' },
                justifyContent: 'space-between',
                gap: 2,
                mt: -5.5,
                mb: 2,
              }}
            >
              <UserAvatar username={user?.username} size={84} ringed />
              <Button
                variant="outlined"
                component={RouterLink}
                to="/settings"
                sx={{ borderRadius: '999px', px: 2.5 }}
              >
                Settings
              </Button>
            </Box>

            <Typography
              variant="h2"
              noWrap
              sx={{ fontSize: { xs: '1.375rem', sm: '1.5rem' } }}
            >
              {user?.username}
            </Typography>
            <Typography
              variant="body2"
              noWrap
              sx={{ color: 'var(--text-secondary)', mb: 2 }}
            >
              @{user?.username} &middot; {user?.email}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ArticleOutlinedIcon sx={{ fontSize: 18, color: 'var(--accent)' }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  <Box component="strong" sx={{ color: 'var(--text-primary)' }}>
                    {postsCount !== null ? postsCount : posts.length}
                  </Box>{' '}
                  {(postsCount ?? posts.length) === 1 ? 'post' : 'posts'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: 'var(--text-muted)' }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  Joined {formatJoinDate(user?.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Section heading */}
        <Typography variant="h4" sx={{ px: 0.5 }}>
          Your Posts
        </Typography>

        {isInitialLoading ? (
          <PostSkeleton count={2} />
        ) : error && posts.length === 0 ? (
          <EmptyState
            variant="error"
            title="Could not load your posts"
            description={error}
            actionLabel="Retry"
            onAction={retry}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            title="No posts yet"
            description="Share your first thought or photo on the feed."
            actionLabel="Go to Feed"
            onAction={() => navigate('/')}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onToggleLike={handleToggleLike}
                onAddComment={handleAddComment}
                onRequireAuth={() => navigate('/login')}
                isLiking={Boolean(likingIds[post._id])}
              />
            ))}

            <Box
              ref={sentinelRef}
              sx={{ py: 2, display: 'flex', justifyContent: 'center' }}
            >
              {isLoadingMore && <CircularProgress size={22} />}
              {!isLoadingMore && hasMore && (
                <Button variant="outlined" onClick={loadMore} sx={{ borderRadius: '999px' }}>
                  Load more
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Profile;
