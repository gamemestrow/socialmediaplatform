import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Link as RouterLink } from 'react-router-dom';
import UserAvatar from './UserAvatar';
import { getFollowersApi, getFollowingApi } from '../api/users.api';
import { getErrorMessage } from '../utils/validators';
import { useAuth } from '../hooks/useAuth';

/**
 * Modal listing a user's followers or following accounts fetched live from the API.
 */
const FollowersDialog = ({
  open,
  onClose,
  userId,
  mode = 'followers',
  isFollowingFn,
  onToggleFollow,
  onRequireAuth,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !userId) return undefined;
    let active = true;
    setLoading(true);
    setError('');

    const fetcher = mode === 'following' ? getFollowingApi : getFollowersApi;
    fetcher(userId)
      .then((data) => {
        if (!active) return;
        setItems(mode === 'following' ? data.following || [] : data.followers || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, `Failed to load ${mode}.`));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, userId, mode]);

  const title = mode === 'following' ? 'Following' : 'Followers';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      disableScrollLock
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.5,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <Typography component="span" variant="h4">
          {title}
        </Typography>
        <IconButton
          aria-label={`Close ${title.toLowerCase()} list`}
          onClick={onClose}
          size="small"
          sx={{ color: 'var(--text-secondary)' }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2, minHeight: 160, maxHeight: 420 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress size={26} />
          </Box>
        ) : error ? (
          <Typography
            variant="body2"
            sx={{ color: 'var(--danger)', textAlign: 'center', py: 4 }}
          >
            {error}
          </Typography>
        ) : items.length === 0 ? (
          <Typography
            variant="body2"
            sx={{ color: 'var(--text-secondary)', textAlign: 'center', py: 4 }}
          >
            {mode === 'following' ? 'Not following anyone yet.' : 'No followers yet.'}
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {items.map((account) => {
              const isSelf = Boolean(user && account.id === user.id);
              const following = isFollowingFn(account.id, account.isFollowing);
              const profilePath = isSelf ? '/profile' : `/users/${account.id}`;

              return (
                <Box
                  key={account.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Box
                    component={RouterLink}
                    to={profilePath}
                    onClick={onClose}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      minWidth: 0,
                      flex: 1,
                      color: 'inherit',
                      textDecoration: 'none',
                    }}
                  >
                    <UserAvatar
                      username={account.username}
                      src={account.avatarUrl}
                      size={40}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="subtitle2"
                        noWrap
                        sx={{ fontWeight: 600, color: 'var(--text-primary)' }}
                      >
                        {account.username}
                      </Typography>
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{ display: 'block', color: 'var(--text-secondary)' }}
                      >
                        @{account.username}
                      </Typography>
                    </Box>
                  </Box>

                  {!isSelf && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={
                        following ? <CheckRoundedIcon sx={{ fontSize: 14 }} /> : undefined
                      }
                      onClick={() => {
                        if (!isAuthenticated) {
                          onClose();
                          onRequireAuth(`follow @${account.username}`);
                          return;
                        }
                        onToggleFollow(account.id, account.username, following);
                      }}
                      sx={{
                        flexShrink: 0,
                        minHeight: 34,
                        px: 2,
                        borderRadius: '999px',
                        fontSize: '0.8rem',
                        borderWidth: 1.5,
                        borderColor: 'var(--accent)',
                        color: following ? '#FFFFFF' : '#3D91FF',
                        backgroundColor: following ? 'var(--accent-tint)' : 'transparent',
                        '&:hover': {
                          borderWidth: 1.5,
                          borderColor: 'var(--accent)',
                          backgroundColor: 'rgba(31, 123, 255, 0.22)',
                        },
                      }}
                    >
                      {following ? 'Following' : 'Follow'}
                    </Button>
                  )}
                </Box>
              );
            })}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default FollowersDialog;
