import { useEffect, useState } from 'react';
import {
  Box,
  ButtonBase,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import BrokenImageOutlinedIcon from '@mui/icons-material/BrokenImageOutlined';
import UserAvatar from './UserAvatar';
import PostBody from './PostBody';
import CommentSection from './CommentSection';
import LikesPopover from './LikesPopover';
import ImageLightbox from './ImageLightbox';
import { timeAgo } from '../utils/timeAgo';
import { useAuth } from '../hooks/useAuth';

/**
 * Social feed card strictly ordered: author row -> text body -> media -> divider -> action row.
 * Includes heart pop animation, likes list popover, broken-image fallback, and inline comments.
 */
const PostCard = ({
  post,
  onToggleLike,
  onAddComment,
  onRequireAuth,
  isLiking = false,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [animateLike, setAnimateLike] = useState(false);
  const [likesAnchorEl, setLikesAnchorEl] = useState(null);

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

  const authorName = post.author?.username || 'unknown';
  const isOwnPost = user && post.author?.userId === user.id;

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
        transition: 'border-color var(--transition-med)',
        '&:hover': {
          borderColor: 'var(--border-strong)',
        },
      }}
    >
      {/* 1. Author row */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0 }}>
        <UserAvatar username={authorName} size={44} ringed={Boolean(isOwnPost)} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="subtitle1"
            noWrap
            sx={{
              fontSize: '1rem',
              fontWeight: 600,
              lineHeight: 1.25,
              color: 'var(--text-primary)',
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
