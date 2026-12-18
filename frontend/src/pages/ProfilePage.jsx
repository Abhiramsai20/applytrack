import { useState } from 'react';
import { Eye, EyeOff, Save, UserCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showSuccess } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const name = formData.name.trim();

    if (!name || name.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }

    if (formData.newPassword) {
      if (!formData.currentPassword) {
        nextErrors.currentPassword = 'Current password is required to change password';
      }
      if (formData.newPassword.length < 6) {
        nextErrors.newPassword = 'New password must be at least 6 characters';
      }
      if (formData.confirmNewPassword !== formData.newPassword) {
        nextErrors.confirmNewPassword = 'New passwords do not match';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');

    try {
      const payload = { name: formData.name.trim() };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }

      await updateProfile(payload);
      showSuccess('Account settings updated.');
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }));
    } catch (err) {
      setServerError(getErrorMessage(err, 'Failed to update account settings.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Account Settings</h1>
          <p className="page-subtitle">Manage your profile information and password.</p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <span className="empty-state-icon" style={{ marginBottom: 0 }}>
              <UserCircle size={26} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px' }}>{user?.name}</h3>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Account Created</div>
            <div className="detail-value">{formatDate(user?.createdAt)}</div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Update Profile</h3>
          </div>

          {serverError && (
            <div className="alert alert-error" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="profile-name" className="form-label">
                  Full Name<span className="required-mark">*</span>
                </label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-group full-width">
                <label htmlFor="profile-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-control"
                  value={user?.email || ''}
                  disabled
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password (only needed to change password)
                </label>
                <div className="password-input-wrap">
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showPasswords ? 'text' : 'password'}
                    placeholder="Enter current password"
                    className={`form-control ${errors.currentPassword ? 'is-invalid' : ''}`}
                    value={formData.currentPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  >
                    {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.currentPassword && (
                  <span className="field-error">{errors.currentPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showPasswords ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                  value={formData.newPassword}
                  onChange={handleChange}
                />
                {errors.newPassword && (
                  <span className="field-error">{errors.newPassword}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmNewPassword" className="form-label">
                  Confirm New Password
                </label>
                <input
                  id="confirmNewPassword"
                  name="confirmNewPassword"
                  type={showPasswords ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  className={`form-control ${errors.confirmNewPassword ? 'is-invalid' : ''}`}
                  value={formData.confirmNewPassword}
                  onChange={handleChange}
                />
                {errors.confirmNewPassword && (
                  <span className="field-error">{errors.confirmNewPassword}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Save size={16} />
                <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
