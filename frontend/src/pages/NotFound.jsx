import { Box, Button, Paper, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const NotFound = () => (
  <Box
    sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 2,
      backgroundColor: 'var(--bg-page)',
    }}
  >
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 5 },
        maxWidth: 440,
        width: '100%',
        borderRadius: '20px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Typography
        sx={{
          fontSize: '4rem',
          fontWeight: 800,
          lineHeight: 1,
          color: 'var(--accent)',
          letterSpacing: '-0.04em',
        }}
      >
        404
      </Typography>
      <Typography variant="h3">Page not found</Typography>
      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" sx={{ mt: 1, px: 3 }}>
        Back to Feed
      </Button>
    </Paper>
  </Box>
);

export default NotFound;
