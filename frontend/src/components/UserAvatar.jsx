import { useEffect, useState } from 'react';
import { Avatar } from '@mui/material';
import { getAvatarGradient, getInitials } from '../utils/avatarColor';

/**
 * Profile avatar displaying the uploaded image when available, falling back
 * cleanly to a deterministic initials-based gradient avatar.
 */
const UserAvatar = ({ username = '', src = '', size = 40, ringed = false, sx = {} }) => {
  const fontSize = Math.max(11, Math.round(size * 0.38));
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const validSrc = src && !imgFailed ? src : undefined;

  return (
    <Avatar
      src={validSrc}
      alt={username ? `${username}'s avatar` : 'User avatar'}
      aria-label={username ? `${username}'s avatar` : 'User avatar'}
      imgProps={{ onError: () => setImgFailed(true), loading: 'lazy' }}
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
