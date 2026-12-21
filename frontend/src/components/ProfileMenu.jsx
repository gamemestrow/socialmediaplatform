import {
  Box,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { useNavigate } from 'react-router-dom';
import UserAvatar from './UserAvatar';
import { useAuth } from '../hooks/useAuth';

/**
 * Anchored top-right profile dropdown menu triggered by the navbar avatar.
 * Closes automatically on outside click, Escape, or navigation.
 */
const ProfileMenu = ({ anchorEl, open, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  return (
    <Menu
      id="profile-menu"
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      slotProps={{
        paper: {
          sx: {
            mt: 1,
            width: 'min(264px, calc(100vw - 32px))',
            p: 1,
          },
        },
      }}
      MenuListProps={{
        'aria-labelledby': 'profile-avatar-button',
        sx: { p: 0 },
      }}
    >
      {/* Header summary: avatar + username + email */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.5,
          py: 1.5,
        }}
      >
        <UserAvatar username={user.username} src={user.avatarUrl} size={42} ringed />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{ fontWeight: 700, color: 'var(--text-primary)' }}
          >
            {user.username}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{ display: 'block', color: 'var(--text-secondary)' }}
          >
            {user.email}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 0.5 }} />

      <MenuItem
        onClick={() => handleNavigate('/profile')}
        sx={{
          borderRadius: '10px',
          minHeight: 44,
          px: 1.5,
          '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
        }}
      >
        <ListItemIcon sx={{ minWidth: 34, color: 'var(--text-secondary)' }}>
          <PersonOutlineIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary="My Profile"
          primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }}
        />
      </MenuItem>

      <MenuItem
        onClick={() => handleNavigate('/settings')}
        sx={{
          borderRadius: '10px',
          minHeight: 44,
          px: 1.5,
          '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
        }}
      >
        <ListItemIcon sx={{ minWidth: 34, color: 'var(--text-secondary)' }}>
          <SettingsOutlinedIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary="Settings"
          primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }}
        />
      </MenuItem>

      <Divider sx={{ my: 0.5 }} />

      <MenuItem
        onClick={handleLogout}
        sx={{
          borderRadius: '10px',
          minHeight: 44,
          px: 1.5,
          color: 'var(--danger)',
          '&:hover': { backgroundColor: 'rgba(255, 92, 108, 0.1)' },
        }}
      >
        <ListItemIcon sx={{ minWidth: 34, color: 'var(--danger)' }}>
          <LogoutOutlinedIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary="Logout"
          primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
        />
      </MenuItem>
    </Menu>
  );
};

export default ProfileMenu;
