
import { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Save,Mail } from 'lucide-react';
import { api } from './api';
import './Settings.css';

function Settings() {
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [monthlyReflectionEnabled, setMonthlyReflectionEnabled] = useState(false);
  const [loadingReflectionPreference, setLoadingReflectionPreference] = useState(true);
  const [togglingReflection, setTogglingReflection] = useState(false);
  useEffect(() => {
    async function fetchMonthlyReflectionPreference() {
      try {
        const response = await api.get('/User/monthlyReflectionPreference');
        setMonthlyReflectionEnabled(response.data.monthlyReflectionEnabled);
      } catch (err) {
        console.error('Failed to fetch monthly reflection preference', err);
      } finally {
        setLoadingReflectionPreference(false);
      }
    }

    fetchMonthlyReflectionPreference();
  }, []);

  async function handleMonthlyReflectionToggle() {
    if (loadingReflectionPreference || togglingReflection) return;

    try {
      setTogglingReflection(true);

      const newValue = !monthlyReflectionEnabled;

      if (newValue) {
        await api.get('/User/enable/sentimentAnalysis');
      } else {
        await api.get('/User/disable/sentimentAnalysis');
      }

      setMonthlyReflectionEnabled(newValue);
    } catch (err) {
      console.error('Failed to update monthly reflection preference', err);
    } finally {
      setTogglingReflection(false);
    }
  }
  useEffect(() => {
    if (!success && !error) return;

    const timer = setTimeout(() => {
      setSuccess('');
      setError('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [success, error]);

  function handlePasswordChange(e) {
    const { name, value } = e.target;

    setPasswords(prev => ({
      ...prev,
      [name]: value
    }));
  }

  function clearPasswordFields() {
    setPasswords({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    const { oldPassword, newPassword, confirmPassword } = passwords;

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (oldPassword === newPassword) {
      setError('Your new password must be different from your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    try {
      setSaving(true);

      const response = await api.post('/User/update/password', {
        oldPassword,
        newPassword
      });

      setSuccess(
        response.data?.message || 'Password updated successfully.'
      );

      clearPasswordFields();
    } catch (err) {
      console.error('Password update error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Unable to update password. Please check your current password.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page settings-page">

      <div className="eyebrow">ACCOUNT SECURITY</div>

      <h1>
        Your <em>security.</em>
      </h1>

      <p className="lead">
        Manage your account security and keep your archive protected.
      </p>
      {/* Monthly Reflections */}
      <div className="settings-card reflection-settings-card">

        <div className="settings-card-content">

          <div className="settings-card-icon">
            <Mail size={20} />
          </div>

          <div className="reflection-info">
            <h3>Monthly Reflections</h3>

            <p>
              Receive a thoughtful letter reflecting on your past echoes,
              emotions, and experiences from the previous month.
            </p>

            <div className="reflection-status">
              {loadingReflectionPreference
                ? 'Loading your preference...'
                : monthlyReflectionEnabled
                  ? 'Monthly reflections are enabled.'
                  : 'Monthly reflections are currently disabled.'}
            </div>
          </div>

          <button
            type="button"
            className={`reflection-toggle ${monthlyReflectionEnabled ? 'active' : ''}`}
            onClick={handleMonthlyReflectionToggle}
            disabled={loadingReflectionPreference || togglingReflection}
          >
            <span className="reflection-toggle-circle"></span>
          </button>

        </div>

      </div>
      {/* Change Password */}
      <div className="settings-card password-settings-card">

        <div className="settings-card-content">

          <div className="settings-card-icon">
            <Lock size={20} />
          </div>

          <div>
            <h3>Change Password</h3>
            <p>
              Update your password regularly to keep your account secure.
            </p>
          </div>

        </div>

        <form
          className="password-form"
          onSubmit={handlePasswordSubmit}
        >

          {/* Current Password */}
          <div className="password-field">
            <label htmlFor="oldPassword">Current Password</label>

            <div className="password-input-wrapper">
              <input
                id="oldPassword"
                name="oldPassword"
                type={showPassword ? 'text' : 'password'}
                value={passwords.oldPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your current password"
                required
              />
            </div>
          </div>

          {/* New Password */}
          <div className="password-field">
            <label htmlFor="newPassword">New Password</label>

            <div className="password-input-wrapper">
              <input
                id="newPassword"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your new password"
                minLength={8}
                required
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="password-field">
            <label htmlFor="confirmPassword">Confirm New Password</label>

            <div className="password-input-wrapper">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Re-enter your new password"
                required
              />
            </div>
          </div>

          {/* Show / Hide Password */}
          <button
            type="button"
            className="password-visibility-btn"
            onClick={() => setShowPassword(prev => !prev)}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPassword ? 'Hide passwords' : 'Show passwords'}
          </button>

          {/* Error / Success */}
          {error && (
            <div className="password-message error">
              {error}
            </div>
          )}

          {success && (
            <div className="password-message success">
              {success}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="password-submit-btn"
            disabled={saving}
          >
            {saving ? (
              'Updating password...'
            ) : (
              <>
                <Save size={16} />
                Update Password
              </>
            )}
          </button>

        </form>

      </div>

    </section>
  );
}

export default Settings;
