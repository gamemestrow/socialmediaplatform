import { Box, Divider, Paper, Skeleton } from '@mui/material';

/**
 * Skeleton placeholder matching the geometry of PostCard during initial loads.
 */
const SinglePostSkeleton = () => (
  <Paper
    elevation={0}
    sx={{
      p: { xs: 2, sm: 3 },
      borderRadius: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Skeleton variant="circular" width={42} height={42} />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="38%" height={20} />
        <Skeleton variant="text" width="24%" height={16} />
      </Box>
    </Box>

    <Box>
      <Skeleton variant="text" width="94%" height={18} />
      <Skeleton variant="text" width="72%" height={18} />
    </Box>

    <Skeleton
      variant="rounded"
      height={200}
      sx={{ borderRadius: '12px', width: '100%' }}
    />

    <Divider />

    <Box sx={{ display: 'flex', gap: 3 }}>
      <Skeleton variant="rounded" width={72} height={28} sx={{ borderRadius: '999px' }} />
      <Skeleton variant="rounded" width={72} height={28} sx={{ borderRadius: '999px' }} />
    </Box>
  </Paper>
);

const PostSkeleton = ({ count = 3 }) => (
  <Box
    aria-label="Loading posts"
    aria-busy="true"
    sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}
  >
    {Array.from({ length: count }).map((_, index) => (
      <SinglePostSkeleton key={index} />
    ))}
  </Box>
);

export default PostSkeleton;
