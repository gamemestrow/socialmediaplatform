import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { changePasswordApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatJoinDate } from '../utils/timeAgo';
import { getErrorMessage, validatePassword } from '../utils/validators';

/**
 * Clean, minimal Settings screen:
 * - Read-only account info
 * - Password update form
 * - Logout action
 */
const Settings = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleField = (field) => (event) => {
    setPasswords((prev) => ({ ...prev, [field]: event.target.value }));
    if (formError) setFormError('');
    if (successMsg) setSuccessMsg('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword) {
      setFormError('Please enter your current password.');
      return;
    }
    const newPassErr = validatePassword(passwords.newPassword, 6);
    if (newPassErr) {
      setFormError(newPassErr);
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setFormError('New passwords do not match.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    setSuccessMsg('');

    try {
      await changePasswordApi({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccessMsg('Your password has been updated.');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not update password.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'var(--bg-page)', pb: 8 }}>
      <Navbar />

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 680,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 2, sm: 3 },
        }}
      >
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{
            alignSelf: 'flex-start',
            color: 'var(--text-secondary)',
            px: 1.5,
            minHeight: 40,
            '&:hover': { color: 'var(--text-primary)', backgroundColor: 'var(--bg-raised)' },
          }}
        >
          Back to Feed
        </Button>

        <Typography variant="h2" sx={{ px: 0.5 }}>
          Settings
        </Typography>

        {/* Account info (read-only) */}
        <Paper
          elevation={0}
          sx={{ p: { xs: 2, sm: 3 }, borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <Typography variant="h4">Account Information</Typography>
          <Divider />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '140px 1fr' }, gap: 1 }}>
            <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
              Username
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              @{user?.username}
            </Typography>

            <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
              Email
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
              {user?.email}
            </Typography>

            <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
              Member since
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {formatJoinDate(user?.createdAt)}
            </Typography>
          </Box>
        </Paper>

        {/* Change password */}
        <Paper
          component="form"
          onSubmit={handleChangePassword}
          elevation={0}
          sx={{ p: { xs: 2, sm: 3 }, borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <Typography variant="h4">Change Password</Typography>
          <Divider />

          {formError && <Alert severity="error">{formError}</Alert>}
          {successMsg && <Alert severity="success">{successMsg}</Alert>}

          <TextField
            fullWidth
            type="password"
            label="Current password"
            autoComplete="current-password"
            value={passwords.currentPassword}
            onChange={handleField('currentPassword')}
            disabled={isSaving}
          />
          <TextField
            fullWidth
            type="password"
            label="New password"
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={handleField('newPassword')}
            disabled={isSaving}
            helperText="Minimum 6 characters"
          />
          <TextField
            fullWidth
            type="password"
            label="Confirm new password"
            autoComplete="new-password"
            value={passwords.confirmPassword}
            onChange={handleField('confirmPassword')}
            disabled={isSaving}
          />

          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' }, px: 3 }}
          >
            {isSaving ? <CircularProgress size={20} color="inherit" /> : 'Update password'}
          </Button>
        </Paper>

        {/* Session */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: '18px',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ mb: 0.5 }}>
              Sign out
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
              Log out of your account on this device.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<LogoutOutlinedIcon />}
            onClick={handleLogout}
            sx={{
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
              px: 3,
              '&:hover': {
                borderColor: 'var(--danger)',
                backgroundColor: 'rgba(255, 92, 108, 0.12)',
              },
            }}
          >
            Logout
          </Button>
        </Paper>
      </Box>
    </Box>
  );
};

export default Settings;
