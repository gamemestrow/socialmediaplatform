import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Collapse,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import BrokenImageOutlinedIcon from '@mui/icons-material/BrokenImageOutlined';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import UserAvatar from './UserAvatar';
import PostBody from './PostBody';
import CommentSection from './CommentSection';
import LikesPopover from './LikesPopover';
import ImageLightbox from './ImageLightbox';
import { timeAgo } from '../utils/timeAgo';
import { useAuth } from '../hooks/useAuth';

/**
 * Social feed card strictly ordered: author row -> text body -> media -> divider -> action row.
 * Includes Follow pill button, View Profile / author posts menu, heart pop animation,
 * likes list popover, broken-image fallback, and inline comments.
 */
const PostCard = ({
  post,
  onToggleLike,
  onAddComment,
  onRequireAuth,
  isLiking = false,
  isFollowing = false,
  onToggleFollow,
}) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [animateLike, setAnimateLike] = useState(false);
  const [likesAnchorEl, setLikesAnchorEl] = useState(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  // Reset broken-image state if image URL changes.
  useEffect(() => {
    setImageError(false);
  }, [post.imageUrl]);

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      onRequireAuth('like posts');
      return;
    }
    if (isLiking) return;

    if (!post.likedByMe) {
      setAnimateLike(true);
      window.setTimeout(() => setAnimateLike(false), 350);
    }
    onToggleLike(post._id);
  };

  const handleOpenLikes = (event) => {
    if (post.likesCount === 0) return;
    setLikesAnchorEl(event.currentTarget);
  };

  const authorId = post.author?.userId;
  const authorName = post.author?.username || 'unknown';
  const isOwnPost = Boolean(user && authorId === user.id);
  const profilePath = isOwnPost ? '/profile' : `/users/${authorId}`;
  const menuOpen = Boolean(menuAnchorEl);

  const handleFollowClick = () => {
    if (!isAuthenticated) {
      onRequireAuth(`follow @${authorName}`);
      return;
    }
    if (onToggleFollow && authorId) {
      onToggleFollow(authorId, authorName, isFollowing);
    }
  };

  const handleViewProfile = () => {
    setMenuAnchorEl(null);
    navigate(profilePath);
  };


  return (
    <Paper
      component="article"
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        transition: 'border-color var(--transition-med), box-shadow var(--transition-med)',
        '&:hover': {
          borderColor: 'var(--border-strong)',
        },
      }}
    >
      {/* 1. Author row */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0, flex: 1 }}>
          <Box
            component={RouterLink}
            to={profilePath}
            aria-label={`View ${authorName}'s profile`}
            sx={{ display: 'inline-flex', borderRadius: '50%', flexShrink: 0 }}
          >
            <UserAvatar
              username={authorName}
              src={post.author?.avatarUrl}
              size={44}
              ringed={isOwnPost}
            />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              component={RouterLink}
              to={profilePath}
              variant="subtitle1"
              noWrap
              sx={{
                display: 'block',
                fontSize: '1rem',
                fontWeight: 600,
                lineHeight: 1.25,
                color: 'var(--text-primary)',
                '&:hover': { color: '#4DA3FF' },
              }}
            >
              {authorName}
            </Typography>
            <Typography
              variant="body2"
              noWrap
              sx={{
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.35,
              }}
            >
              @{authorName}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                mt: 0.25,
              }}
            >
              {timeAgo(post.createdAt)}
            </Typography>
          </Box>
        </Box>

        {/* Right actions: Follow pill button + More options menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          {!isOwnPost && onToggleFollow && (
            <Button
              variant="outlined"
              size="small"
              onClick={handleFollowClick}
              startIcon={isFollowing ? <CheckRoundedIcon sx={{ fontSize: 15 }} /> : undefined}
              aria-pressed={isFollowing}
              sx={{
                minHeight: 34,
                px: { xs: 1.5, sm: 2 },
                borderRadius: '999px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                borderWidth: 1.5,
                borderColor: 'var(--accent)',
                color: isFollowing ? '#FFFFFF' : '#3D91FF',
                backgroundColor: isFollowing ? 'var(--accent-tint)' : 'transparent',
                boxShadow: isFollowing ? '0 0 10px rgba(31, 123, 255, 0.18)' : 'none',
                '&:hover': {
                  borderWidth: 1.5,
                  borderColor: 'var(--accent)',
                  backgroundColor: isFollowing
                    ? 'rgba(31, 123, 255, 0.24)'
                    : 'var(--accent-tint)',
                },
              }}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Button>
          )}

          <IconButton
            aria-label={`More options for ${authorName}'s post`}
            aria-controls={menuOpen ? `post-menu-${post._id}` : undefined}
            aria-haspopup="menu"
            aria-expanded={menuOpen ? 'true' : undefined}
            onClick={(e) => setMenuAnchorEl(e.currentTarget)}
            size="small"
            sx={{
              width: 36,
              height: 36,
              color: 'var(--text-secondary)',
              '&:hover': {
                color: 'var(--text-primary)',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
              },
            }}
          >
            <MoreHorizRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Post options menu: View profile / Specific person's posts */}
      <Menu
        id={`post-menu-${post._id}`}
        anchorEl={menuAnchorEl}
        open={menuOpen}
        onClose={() => setMenuAnchorEl(null)}
        disableScrollLock
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 210,
              p: 0.75,
            },
          },
        }}
      >
        <MenuItem
          onClick={handleViewProfile}
          sx={{
            borderRadius: '10px',
            minHeight: 42,
            px: 1.5,
            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: 'var(--accent)' }}>
            <PersonOutlineRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="View Profile"
            primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
          />
        </MenuItem>
      </Menu>

      {/* 2. Body text */}
      {post.text && <PostBody text={post.text} />}

      {/* 3. Optional media */}
      {post.imageUrl && (
        imageError ? (
          <Box
            sx={{
              height: 160,
              borderRadius: '12px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg-raised)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              color: 'var(--text-muted)',
            }}
          >
            <BrokenImageOutlinedIcon sx={{ fontSize: 32 }} />
            <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
              Image could not be loaded
            </Typography>
          </Box>
        ) : (
          <Box
            component="button"
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open image in full view"
            sx={{
              display: 'block',
              width: '100%',
              p: 0,
              border: '1px solid var(--border)',
              borderRadius: '12px',
              overflow: 'hidden',
              backgroundColor: 'var(--bg-page)',
              cursor: 'zoom-in',
              transition: 'border-color var(--transition-fast)',
              '&:hover': { borderColor: 'var(--border-strong)' },
            }}
          >
            <Box
              component="img"
              src={post.imageUrl}
              alt={`Attachment shared by ${authorName}`}
              loading="lazy"
              onError={() => setImageError(true)}
              sx={{
                display: 'block',
                width: '100%',
                maxHeight: 480,
                objectFit: 'cover',
              }}
            />
          </Box>
        )
      )}

      {/* 4. Divider */}
      <Divider />

      {/* 5. Action row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 2, sm: 3 },
        }}
      >
        {/* Like toggle + count popover */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={post.likedByMe ? 'Unlike' : 'Like'}>
            <IconButton
              aria-label={post.likedByMe ? 'Unlike post' : 'Like post'}
              aria-pressed={Boolean(post.likedByMe)}
              onClick={handleLikeClick}
              sx={{
                minWidth: 44,
                minHeight: 44,
                color: post.likedByMe ? 'var(--like)' : 'var(--text-secondary)',
                '&:hover': {
                  color: 'var(--like)',
                  backgroundColor: 'var(--like-tint)',
                },
              }}
            >
              {post.likedByMe ? (
                <FavoriteIcon className={animateLike ? 'like-pop' : ''} />
              ) : (
                <FavoriteBorderIcon />
              )}
            </IconButton>
          </Tooltip>

          <ButtonBase
            aria-label={`View ${post.likesCount} likes`}
            onClick={handleOpenLikes}
            disabled={post.likesCount === 0}
            sx={{
              minHeight: 36,
              px: 1,
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: post.likedByMe ? 'var(--like)' : 'var(--text-secondary)',
              cursor: post.likesCount > 0 ? 'pointer' : 'default',
              transition: 'background-color var(--transition-fast)',
              '&:hover': post.likesCount > 0
                ? { backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }
                : {},
            }}
          >
            {post.likesCount}
          </ButtonBase>
        </Box>

        {/* Comment toggle */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Comments">
            <IconButton
              aria-label={commentsOpen ? 'Hide comments' : 'Show comments'}
              aria-expanded={commentsOpen}
              onClick={() => setCommentsOpen((prev) => !prev)}
              sx={{
                minWidth: 44,
                minHeight: 44,
                color: commentsOpen ? 'var(--accent)' : 'var(--text-secondary)',
                '&:hover': {
                  color: 'var(--accent)',
                  backgroundColor: 'var(--accent-tint)',
                },
              }}
            >
              <ChatBubbleOutlineRoundedIcon />
            </IconButton>
          </Tooltip>
          <ButtonBase
            onClick={() => setCommentsOpen((prev) => !prev)}
            aria-label={`${post.commentsCount} comments`}
            sx={{
              minHeight: 36,
              px: 1,
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: commentsOpen ? 'var(--accent)' : 'var(--text-secondary)',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--text-primary)',
              },
            }}
          >
            {post.commentsCount}
          </ButtonBase>
        </Box>
      </Box>

      {/* Expandable inline comments */}
      <Collapse in={commentsOpen} timeout="auto" unmountOnExit>
        <CommentSection
          comments={post.comments}
          onAddComment={(commentText) => onAddComment(post._id, commentText)}
          onRequireAuth={onRequireAuth}
        />
      </Collapse>

      {/* Likes list popover */}
      <LikesPopover
        anchorEl={likesAnchorEl}
        open={Boolean(likesAnchorEl)}
        onClose={() => setLikesAnchorEl(null)}
        likes={post.likes}
      />

      {/* Full-size image lightbox */}
      <ImageLightbox
        src={post.imageUrl}
        alt={`Image posted by ${authorName}`}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </Paper>
  );
};

export default PostCard;
