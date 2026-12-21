import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import UserAvatar from '../components/UserAvatar';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import EmptyState from '../components/EmptyState';
import AuthPromptDialog from '../components/AuthPromptDialog';
import FollowersDialog from '../components/FollowersDialog';
import { updateAvatarApi } from '../api/auth.api';
import { getAuthorStatsApi } from '../api/posts.api';
import { useAuth } from '../hooks/useAuth';
import { useFollows } from '../hooks/useFollows';
import { useToast } from '../hooks/useToast';
import { useInfiniteFeed } from '../hooks/useInfiniteFeed';
import { usePostActions } from '../hooks/usePostActions';
import { formatJoinDate } from '../utils/timeAgo';
import { getErrorMessage, validateImageFile } from '../utils/validators';

/**
 * Profile screen supporting both:
 * - `/profile` (authenticated user's own profile with avatar upload)
 * - `/users/:userId` (any user's public profile, followers, and posts)
 */
const Profile = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const { showToast } = useToast();
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const { isFollowing, toggleFollow } = useFollows();
  const avatarInputRef = useRef(null);

  const targetUserId = paramUserId || user?.id || '';
  const isOwnProfile = Boolean(user && (!paramUserId || paramUserId === user.id));

  const [profileUser, setProfileUser] = useState(() => (isOwnProfile ? user : null));
  const [postsCount, setPostsCount] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [followModal, setFollowModal] = useState({ open: false, mode: 'followers' });
  const [authPrompt, setAuthPrompt] = useState({ open: false, action: 'continue' });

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
    author: targetUserId,
    limit: 10,
    authKey: user?.id || 'guest',
  });

  const { likingIds, handleToggleLike, handleAddComment } = usePostActions(
    posts,
    updatePost
  );

  // Smoothly scroll to top whenever switching viewed profiles.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [targetUserId]);

  useEffect(() => {
    if (!targetUserId) return undefined;
    let active = true;
    setProfileError('');
    if (isOwnProfile) {
      setProfileUser(user);
    } else {
      setProfileUser(null);
    }

    getAuthorStatsApi(targetUserId)
      .then((data) => {
        if (!active) return;
        setProfileUser(data.user);
        setPostsCount(data.postsCount);
      })
      .catch((err) => {
        if (!active) return;
        setPostsCount(null);
        if (!isOwnProfile) {
          setProfileError(getErrorMessage(err, 'User not found.'));
        }
      });

    return () => {
      active = false;
    };
  }, [targetUserId, isOwnProfile, user]);

  const openAuthPrompt = (action) => {
    setAuthPrompt({ open: true, action });
  };

  const displayName = profileUser?.username || (posts[0]?.author?.username ?? '');
  const avatarSrc = isOwnProfile
    ? user?.avatarUrl || profileUser?.avatarUrl
    : profileUser?.avatarUrl || posts[0]?.author?.avatarUrl;
  const followingTarget = isFollowing(targetUserId, profileUser?.isFollowing);
  const followersCount = profileUser?.followersCount ?? 0;
  const followingCount = profileUser?.followingCount ?? 0;

  const handleFollowProfile = async () => {
    if (!isAuthenticated) {
      openAuthPrompt(`follow @${displayName || 'this user'}`);
      return;
    }
    const result = await toggleFollow(targetUserId, displayName || 'user', followingTarget);
    if (result) {
      setProfileUser((prev) =>
        prev
          ? {
              ...prev,
              followersCount: result.followersCount,
              followingCount: result.followingCount,
              isFollowing: result.following,
            }
          : prev
      );
    }
  };

  const handleToggleAnyFollow = async (targetId, targetName, currentState) => {
    const result = await toggleFollow(targetId, targetName, currentState);
    if (result && isOwnProfile && typeof result.myFollowingCount === 'number') {
      setProfileUser((prev) =>
        prev ? { ...prev, followingCount: result.myFollowingCount } : prev
      );
    } else if (result && targetId === targetUserId) {
      setProfileUser((prev) =>
        prev
          ? {
              ...prev,
              followersCount: result.followersCount,
              followingCount: result.followingCount,
              isFollowing: result.following,
            }
          : prev
      );
    }
  };

  const handleAvatarSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showToast(validationError, 'error');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const data = await updateAvatarApi(file);
      updateUser(data.user);
      setProfileUser(data.user);
      showToast('Profile image updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update profile image.'), 'error');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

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
        {profileError && !profileUser ? (
          <EmptyState
            variant="error"
            title="Profile unavailable"
            description={profileError}
            actionLabel="Back to Feed"
            onAction={() => navigate('/')}
          />
        ) : (
        <>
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
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <UserAvatar username={displayName} src={avatarSrc} size={84} ringed />
                {isOwnProfile && (
                  <>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={handleAvatarSelected}
                    />
                    <Tooltip title="Change profile image">
                      <IconButton
                        aria-label="Change profile image"
                        onClick={() => avatarInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        size="small"
                        sx={{
                          position: 'absolute',
                          right: -2,
                          bottom: -2,
                          width: 32,
                          height: 32,
                          backgroundColor: 'var(--bg-raised)',
                          border: '1.5px solid var(--accent)',
                          color: '#FFFFFF',
                          '&:hover': {
                            backgroundColor: 'var(--accent)',
                          },
                        }}
                      >
                        {isUploadingAvatar ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <PhotoCameraOutlinedIcon sx={{ fontSize: 16 }} />
                        )}
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Box>
              {isOwnProfile ? (
                <Button
                  variant="outlined"
                  component={RouterLink}
                  to="/settings"
                  sx={{ borderRadius: '999px', px: 2.5 }}
                >
                  Settings
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  onClick={handleFollowProfile}
                  startIcon={
                    followingTarget ? <CheckRoundedIcon sx={{ fontSize: 16 }} /> : undefined
                  }
                  sx={{
                    borderRadius: '999px',
                    px: 3,
                    borderWidth: 1.5,
                    borderColor: 'var(--accent)',
                    color: followingTarget ? '#FFFFFF' : '#3D91FF',
                    backgroundColor: followingTarget ? 'var(--accent-tint)' : 'transparent',
                    '&:hover': {
                      borderWidth: 1.5,
                      borderColor: 'var(--accent)',
                      backgroundColor: 'rgba(31, 123, 255, 0.22)',
                    },
                  }}
                >
                  {followingTarget ? 'Following' : 'Follow'}
                </Button>
              )}
            </Box>

            <Typography
              variant="h2"
              noWrap
              sx={{ fontSize: { xs: '1.375rem', sm: '1.5rem' } }}
            >
              {displayName || 'Loading...'}
            </Typography>
            <Typography
              variant="body2"
              noWrap
              sx={{ color: 'var(--text-secondary)', mb: 2 }}
            >
              @{displayName || 'user'}
              {isOwnProfile && profileUser?.email ? ` · ${profileUser.email}` : ''}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ArticleOutlinedIcon sx={{ fontSize: 18, color: 'var(--accent)' }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  <Box component="strong" sx={{ color: 'var(--text-primary)' }}>
                    {postsCount !== null ? postsCount : posts.length}
                  </Box>{' '}
                  {(postsCount ?? posts.length) === 1 ? 'post' : 'posts'}
                </Typography>
              </Box>

              <ButtonBase
                onClick={() => setFollowModal({ open: true, mode: 'followers' })}
                sx={{
                  borderRadius: '8px',
                  px: 0.5,
                  py: 0.25,
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
                }}
              >
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  <Box component="strong" sx={{ color: 'var(--text-primary)' }}>
                    {followersCount}
                  </Box>{' '}
                  {followersCount === 1 ? 'follower' : 'followers'}
                </Typography>
              </ButtonBase>

              <ButtonBase
                onClick={() => setFollowModal({ open: true, mode: 'following' })}
                sx={{
                  borderRadius: '8px',
                  px: 0.5,
                  py: 0.25,
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
                }}
              >
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  <Box component="strong" sx={{ color: 'var(--text-primary)' }}>
                    {followingCount}
                  </Box>{' '}
                  following
                </Typography>
              </ButtonBase>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: 'var(--text-muted)' }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  Joined {formatJoinDate(profileUser?.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Section heading */}
        <Typography variant="h4" sx={{ px: 0.5 }}>
          {isOwnProfile ? 'Your Posts' : `Posts by @${displayName || 'user'}`}
        </Typography>

        {isInitialLoading ? (
          <PostSkeleton count={2} />
        ) : error && posts.length === 0 ? (
          <EmptyState
            variant="error"
            title="Could not load posts"
            description={error}
            actionLabel="Retry"
            onAction={retry}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            title="No posts yet"
            description={
              isOwnProfile
                ? 'Share your first thought or photo on the feed.'
                : `@${displayName || 'This user'} hasn't posted yet.`
            }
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
                onRequireAuth={openAuthPrompt}
                isLiking={Boolean(likingIds[post._id])}
                isFollowing={isFollowing(post.author?.userId, post.author?.isFollowing)}
                onToggleFollow={handleToggleAnyFollow}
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
        </>
        )}
      </Box>

      <FollowersDialog
        open={followModal.open}
        onClose={() => setFollowModal((prev) => ({ ...prev, open: false }))}
        userId={targetUserId}
        mode={followModal.mode}
        isFollowingFn={isFollowing}
        onToggleFollow={handleToggleAnyFollow}
        onRequireAuth={openAuthPrompt}
      />

      <AuthPromptDialog
        open={authPrompt.open}
        onClose={() => setAuthPrompt((prev) => ({ ...prev, open: false }))}
        actionLabel={authPrompt.action}
      />
    </Box>
  );
};

export default Profile;
