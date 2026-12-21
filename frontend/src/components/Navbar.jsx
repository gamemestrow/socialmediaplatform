import { useState } from 'react';
import { AppBar, Box, Button, IconButton, Toolbar, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import UserAvatar from './UserAvatar';
import ProfileMenu from './ProfileMenu';
import { useAuth } from '../hooks/useAuth';

/**
 * Sticky minimalist top navbar matching the TaskPlanet Social header:
 * bold "Social" wordmark on the left and a single ringed avatar on the right.
 */
const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(9, 11, 23, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <Toolbar
        sx={{
          width: '100%',
          maxWidth: 1440,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          minHeight: { xs: 64, sm: 68 },
          justifyContent: 'space-between',
        }}
      >
        <Typography
          component={RouterLink}
          to="/"
          variant="h2"
          sx={{
            fontSize: { xs: '1.5rem', sm: '1.625rem' },
            fontWeight: 800,
            color: 'var(--text-primary)',
            letterSpacing: '-0.03em',
            textDecoration: 'none',
            transition: 'opacity var(--transition-fast)',
            '&:hover': { opacity: 0.9 },
          }}
        >
          Social
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isAuthenticated && user ? (
            <>
              <IconButton
                id="profile-avatar-button"
                aria-label="Open profile menu"
                aria-controls={menuOpen ? 'profile-menu' : undefined}
                aria-haspopup="menu"
                aria-expanded={menuOpen ? 'true' : undefined}
                onClick={handleOpenMenu}
                sx={{
                  p: 0.5,
                  borderRadius: '50%',
                  transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                  '&:hover': {
                    transform: 'scale(1.04)',
                    boxShadow: '0 0 0 3px var(--accent-tint)',
                  },
                }}
              >
                <UserAvatar username={user.username} src={user.avatarUrl} size={40} ringed />
              </IconButton>
              <ProfileMenu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleCloseMenu}
              />
            </>
          ) : (
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              sx={{
                borderRadius: '999px',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
                px: 2.5,
                minHeight: 40,
                backgroundColor: 'var(--accent-tint)',
                '&:hover': {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'rgba(31, 123, 255, 0.22)',
                },
              }}
            >
              Log in
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
