const AVATAR_PALETTE = [
  'linear-gradient(135deg, #1F7BFF, #1B4EB7)',
  'linear-gradient(135deg, #7C3AED, #4C1D95)',
  'linear-gradient(135deg, #0EA5E9, #0369A1)',
  'linear-gradient(135deg, #1FB57A, #0F766E)',
  'linear-gradient(135deg, #E0A100, #B45309)',
  'linear-gradient(135deg, #FF4D6D, #BE123C)',
  'linear-gradient(135deg, #EC4899, #9D174D)',
  'linear-gradient(135deg, #6366F1, #3730A3)',
];

/**
 * Deterministically pick a gradient background from a username hash so each
 * user keeps a consistent avatar identity across every post and comment.
 */
export const getAvatarGradient = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

/**
 * Extract up to 2 uppercase initials from a username (splitting on _ or spaces).
 */
export const getInitials = (name = '') => {
  const cleaned = name.trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/[\s_-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};
