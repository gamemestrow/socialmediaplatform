import { Box, Button, Paper, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';

/**
 * Reusable empty and error state card for the feed and profile views.
 */
const EmptyState = ({
  variant = 'empty',
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const isError = variant === 'error';
  const Icon = isError ? ErrorOutlineIcon : ForumOutlinedIcon;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        borderRadius: '18px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isError ? 'rgba(255, 92, 108, 0.14)' : 'var(--accent-tint)',
          color: isError ? 'var(--danger)' : 'var(--accent)',
          mb: 0.5,
        }}
      >
        <Icon sx={{ fontSize: 28 }} />
      </Box>

      <Typography variant="h4" sx={{ color: 'var(--text-primary)' }}>
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body2"
          sx={{ color: 'var(--text-secondary)', maxWidth: 360 }}
        >
          {description}
        </Typography>
      )}

      {onAction && actionLabel && (
        <Button
          variant="outlined"
          onClick={onAction}
          startIcon={isError ? <RefreshIcon /> : undefined}
          sx={{
            mt: 1,
            borderRadius: '999px',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          {actionLabel}
        </Button>
      )}
    </Paper>
  );
};

export default EmptyState;
