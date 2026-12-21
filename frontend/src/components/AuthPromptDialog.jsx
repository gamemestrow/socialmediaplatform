import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Shown when an unauthenticated visitor clicks Like, Comment, or tries to post
 * on the publicly readable feed.
 */
const AuthPromptDialog = ({ open, onClose, actionLabel = 'continue' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const goTo = (path) => {
    onClose();
    navigate(path, { state: { from: location } });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
        <LockOutlinedIcon sx={{ color: 'var(--accent)' }} />
        <Typography component="span" variant="h4">
          Sign in required
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pb: 2 }}>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
          Log in or create a free account to {actionLabel}.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button variant="outlined" fullWidth onClick={() => goTo('/signup')}>
          Sign up
        </Button>
        <Button variant="contained" fullWidth onClick={() => goTo('/login')}>
          Log in
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AuthPromptDialog;
