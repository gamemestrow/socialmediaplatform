import { Box, Paper, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

/**
 * Centered authentication card layout with a subtle radial blue glow behind it.
 */
const AuthLayout = ({ title, subtitle, children }) => (
  <Box
    sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 2,
      py: { xs: 4, sm: 6 },
      position: 'relative',
      overflow: 'hidden',
      background:
        'radial-gradient(circle at 50% 18%, rgba(31, 123, 255, 0.16) 0%, rgba(27, 78, 183, 0.06) 32%, rgba(9, 11, 23, 0) 62%), var(--bg-page)',
    }}
  >
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        maxWidth: 440,
        p: { xs: 3, sm: 4 },
        borderRadius: '20px',
        border: '1px solid var(--border)',
        backgroundColor: 'rgba(14, 19, 34, 0.94)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.45)',
      }}
    >
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Typography
          component={RouterLink}
          to="/"
          sx={{
            display: 'inline-block',
            fontSize: '1.75rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            mb: 1.5,
          }}
        >
          Social
        </Typography>
        <Typography variant="h2" sx={{ fontSize: '1.5rem', mb: 0.75 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {children}
    </Paper>
  </Box>
);

export default AuthLayout;
