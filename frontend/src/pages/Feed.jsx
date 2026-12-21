import { useRef, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Fab,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Navbar from '../components/Navbar';
import PostComposer from '../components/PostComposer';
import FeedFilters from '../components/FeedFilters';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import EmptyState from '../components/EmptyState';
import AuthPromptDialog from '../components/AuthPromptDialog';
import { useAuth } from '../hooks/useAuth';
import { useInfiniteFeed } from '../hooks/useInfiniteFeed';
import { usePostActions } from '../hooks/usePostActions';

/**
 * Primary public social feed screen.
 * Readable without logging in; creating posts, liking, and commenting prompt sign-in.
 */
const Feed = () => {
  const { user, isAuthenticated } = useAuth();
  const [sort, setSort] = useState('latest');
  const [authPrompt, setAuthPrompt] = useState({ open: false, action: 'continue' });
  const composerRef = useRef(null);

  const {
    posts,
    hasMore,
    isInitialLoading,
    isLoadingMore,
    error,
    sentinelRef,
    loadMore,
    retry,
    prependPost,
    updatePost,
  } = useInfiniteFeed({
    sort,
    limit: 10,
    authKey: user?.id || 'guest',
  });

  const { likingIds, handleToggleLike, handleAddComment } = usePostActions(
    posts,
    updatePost
  );

  const openAuthPrompt = (action) => {
    setAuthPrompt({ open: true, action });
  };

  const handleSortChange = (nextSort) => {
    if (nextSort === sort) return;
    setSort(nextSort);
  };

  const handlePostCreated = (newPost) => {
    if (sort === 'latest') {
      prependPost(newPost);
    } else {
      // Switch to "All Post" so the author immediately sees their new post at the top.
      setSort('latest');
    }
  };

  const handleFabClick = () => {
    if (!isAuthenticated) {
      openAuthPrompt('create a post');
      return;
    }
    composerRef.current?.focusComposer();
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'var(--bg-page)', pb: 10 }}>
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
        <PostComposer
          ref={composerRef}
          onPostCreated={handlePostCreated}
          onRequireAuth={openAuthPrompt}
        />

        <FeedFilters value={sort} onChange={handleSortChange} />

        {/* Feed state handling: initial skeleton -> error -> empty -> post list */}
        {isInitialLoading ? (
          <PostSkeleton count={3} />
        ) : error && posts.length === 0 ? (
          <EmptyState
            variant="error"
            title="Couldn't load the feed"
            description={error}
            actionLabel="Retry"
            onAction={retry}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            title="No posts yet"
            description="No posts yet, be the first to share something with the community."
            actionLabel="Create a post"
            onAction={handleFabClick}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onToggleLike={handleToggleLike}
                onAddComment={handleAddComment}
                onRequireAuth={openAuthPrompt}
                isLiking={Boolean(likingIds[post._id])}
              />
            ))}

            {/* Pagination sentinel + graceful states */}
            <Box
              ref={sentinelRef}
              sx={{
                py: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              {isLoadingMore && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <CircularProgress size={22} thickness={4} />
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    Loading more posts...
                  </Typography>
                </Box>
              )}

              {!isLoadingMore && error && (
                <Button variant="outlined" onClick={retry}>
                  Failed to load more — Retry
                </Button>
              )}

              {!isLoadingMore && !error && hasMore && (
                <Button
                  variant="outlined"
                  onClick={loadMore}
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-secondary)',
                    px: 3,
                  }}
                >
                  Load more
                </Button>
              )}

              {!hasMore && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    color: 'var(--text-muted)',
                    py: 1,
                  }}
                >
                  <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                  <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
                    You&apos;re all caught up
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        )}
      </Box>

      {/* Mobile-only floating "+" action button matching the TaskPlanet FAB */}
      <Fab
        aria-label="Create new post"
        onClick={handleFabClick}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          position: 'fixed',
          right: 16,
          bottom: 24,
          zIndex: 1000,
          width: 56,
          height: 56,
          backgroundColor: 'rgba(27, 78, 183, 0.92)',
          color: '#FFFFFF',
          border: '1.5px solid var(--accent)',
          boxShadow: '0 8px 24px rgba(31, 123, 255, 0.42), 0 0 18px rgba(31, 123, 255, 0.25)',
          transition: 'transform var(--transition-fast), background-color var(--transition-fast)',
          '&:hover': {
            backgroundColor: 'var(--accent)',
            transform: 'scale(1.06)',
          },
          '&:active': {
            transform: 'scale(0.96)',
          },
        }}
      >
        <AddIcon sx={{ fontSize: 28 }} />
      </Fab>

      <AuthPromptDialog
        open={authPrompt.open}
        onClose={() => setAuthPrompt((prev) => ({ ...prev, open: false }))}
        actionLabel={authPrompt.action}
      />
    </Box>
  );
};

export default Feed;
