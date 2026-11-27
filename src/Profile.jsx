
import { useEffect, useState } from 'react';
import {
  UserRound,
  Mail,
  CalendarDays,
  AtSign,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { api } from './api';
import './Profile.css';

function Profile({ onTokenUpdate }) {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: ''
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  useEffect(() => {
    if (!success && !error) return;

    const timer = setTimeout(() => {
        setSuccess('');
        setError('');
    }, 3000);

    return () => clearTimeout(timer);
    }, [success, error]);
  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await api.get('/User/getProfile');
        setProfile(response.data);

        setFormData({
          fullName: response.data.name || '',
          username: response.data.username || '',
          email: response.data.email || ''
        });
      } catch (err) {
        console.error('Profile fetch error:', err);
        setError('Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  function formatDate(date) {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  function handleCancel() {
    setFormData({
      fullName: profile.name || '',
      username: profile.username || '',
      email: profile.email || ''
    });

    setEditing(false);
    setError('');
    setSuccess('');
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/User/update/profile', formData);
      const newJwt = response.data.jwt;
        if (newJwt) {
        onTokenUpdate(newJwt);
        }
      setProfile({
        ...profile,
        name: formData.fullName,
        username: formData.username,
        email: formData.email
      });

      setEditing(false);
      setSuccess(
        response.data.message || 'Profile updated successfully.'
      );

    } catch (err) {
      console.error('Profile update error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to update your profile.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="page profile-page">
        <div className="eyebrow">YOUR PERSONAL SPACE</div>
        <h1>Your <em>Profile.</em></h1>
        <div className="profile-card profile-loading">
          Loading your profile...
        </div>
      </section>
    );
  }

  return (
    <section className="page profile-page">

      <div className="eyebrow">YOUR PERSONAL SPACE</div>

      <h1>Your <em>Profile.</em></h1>

      <p className="profile-subtitle">
        The person behind every echo.
      </p>

      <div className="profile-card">

        {/* Profile header */}
        <div className="profile-header">

          <div className="profile-avatar">
            <UserRound size={30} />
          </div>

          <div className="profile-heading">
            <h2>{profile?.name || 'Your Name'}</h2>
            <span>@{profile?.username || 'username'}</span>
          </div>

          {!editing && (
            <button
              className="profile-edit-btn"
              onClick={() => {
                setEditing(true);
                setError('');
                setSuccess('');
              }}
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          )}

        </div>

        <div className="profile-divider" />

        {/* Messages */}
        {error && (
          <div className="profile-message error">
            {error}
          </div>
        )}

        {success && (
          <div className="profile-message success">
            {success}
          </div>
        )}

        {/* Edit mode */}
        {editing ? (

          <form className="profile-form" onSubmit={handleSave}>

            <div className="profile-field">
              <label>FULL NAME</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="profile-field">
              <label>USERNAME</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="profile-field">
              <label>EMAIL ADDRESS</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="profile-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

          </form>

        ) : (

          /* View mode */
          <div className="profile-details">

            <div className="profile-detail">
              <div className="profile-detail-icon">
                <UserRound size={18} />
              </div>

              <div>
                <small>FULL NAME</small>
                <p>{profile?.name || 'Not provided'}</p>
              </div>
            </div>

            <div className="profile-detail">
              <div className="profile-detail-icon">
                <AtSign size={18} />
              </div>

              <div>
                <small>USERNAME</small>
                <p>{profile?.username || 'Not provided'}</p>
              </div>
            </div>

            <div className="profile-detail">
              <div className="profile-detail-icon">
                <Mail size={18} />
              </div>

              <div>
                <small>EMAIL ADDRESS</small>
                <p>{profile?.email || 'Not provided'}</p>
              </div>
            </div>

            <div className="profile-detail">
              <div className="profile-detail-icon">
                <CalendarDays size={18} />
              </div>

              <div>
                <small>MEMBER SINCE</small>
                <p>{formatDate(profile?.memberSince)}</p>
              </div>
            </div>

          </div>

        )}

      </div>
    </section>
  );
}

export default Profile;
