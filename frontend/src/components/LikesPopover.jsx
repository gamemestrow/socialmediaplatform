import { Box, Popover, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import UserAvatar from './UserAvatar';

/**
 * Small popover listing usernames of everyone who liked a post.
 * Works cleanly on both mobile tap and desktop click.
 */
const LikesPopover = ({ anchorEl, open, onClose, likes = [] }) => {
  const MAX_VISIBLE = 12;
  const visibleLikes = likes.slice(0, MAX_VISIBLE);
  const remainingCount = Math.max(0, likes.length - MAX_VISIBLE);

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{
        paper: {
          sx: {
            width: 240,
            maxHeight: 280,
            p: 1.5,
            mb: 1,
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, px: 0.5 }}>
        <FavoriteIcon sx={{ fontSize: 16, color: 'var(--like)' }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Liked by ({likes.length})
        </Typography>
      </Box>

      {likes.length === 0 ? (
        <Typography variant="caption" sx={{ px: 0.5, color: 'var(--text-muted)' }}>
          No likes yet.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {visibleLikes.map((like) => (
            <Box
              key={like.userId || like.username}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 0.5 }}
            >
              <UserAvatar username={like.username} size={26} />
              <Typography
                variant="body2"
                noWrap
                sx={{ color: 'var(--text-primary)', fontWeight: 500 }}
              >
                {like.username}
              </Typography>
            </Box>
          ))}
          {remainingCount > 0 && (
            <Typography
              variant="caption"
              sx={{ px: 0.5, pt: 0.5, color: 'var(--text-secondary)' }}
            >
              and {remainingCount} {remainingCount === 1 ? 'other' : 'others'}
            </Typography>
          )}
        </Box>
      )}
    </Popover>
  );
};

export default LikesPopover;
