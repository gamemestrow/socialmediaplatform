import { Avatar } from '@mui/material';
import { getAvatarGradient, getInitials } from '../utils/avatarColor';

/**
 * Deterministic initials-based avatar with optional accent ring matching the
 * TaskPlanet navbar and post card avatar styling.
 */
const UserAvatar = ({ username = '', size = 40, ringed = false, sx = {} }) => {
  const fontSize = Math.max(11, Math.round(size * 0.38));

  return (
    <Avatar
      aria-label={username ? `${username}'s avatar` : 'User avatar'}
      sx={{
        width: size,
        height: size,
        fontSize,
        fontWeight: 700,
        letterSpacing: '0.02em',
        color: '#FFFFFF',
        background: getAvatarGradient(username),
        flexShrink: 0,
        border: ringed ? '2px solid var(--accent)' : '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: ringed ? '0 0 0 2px var(--bg-page)' : 'none',
        ...sx,
      }}
    >
      {getInitials(username)}
    </Avatar>
  );
};

export default UserAvatar;
