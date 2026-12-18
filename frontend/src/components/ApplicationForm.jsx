import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { toInputDate } from '../utils/formatters';

const buildInitialState = (initialValues) => ({
  companyName: initialValues?.companyName || '',
  jobRole: initialValues?.jobRole || '',
  jobType: initialValues?.jobType || 'Internship',
  location: initialValues?.location || '',
  applicationDate: toInputDate(initialValues?.applicationDate) || toInputDate(new Date()),
  status: initialValues?.status || 'Applied',
  jobUrl: initialValues?.jobUrl || '',
  interviewDate: toInputDate(initialValues?.interviewDate) || '',
  followUpDate: toInputDate(initialValues?.followUpDate) || '',
  jobDescription: initialValues?.jobDescription || '',
  notes: initialValues?.notes || '',
});

export default function ApplicationForm({
  initialValues = null,
  onSubmit,
  submitLabel = 'Save Application',
  submitting = false,
  serverError = '',
  cancelTo = '/applications',
}) {
  const [formData, setFormData] = useState(() => buildInitialState(initialValues));
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};

    if (!formData.companyName.trim()) {
      nextErrors.companyName = 'Company name is required';
    }
    if (!formData.jobRole.trim()) {
      nextErrors.jobRole = 'Job role is required';
    }
    if (!formData.applicationDate) {
      nextErrors.applicationDate = 'Application date is required';
    }
    if (formData.jobUrl.trim()) {
      try {
        const parsed = new URL(formData.jobUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.jobUrl = 'URL must start with http:// or https://';
        }
      } catch {
        nextErrors.jobUrl = 'Please enter a valid URL (e.g., https://company.com/job)';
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
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      jobType: formData.jobType,
      location: formData.location.trim(),
      applicationDate: formData.applicationDate,
      status: formData.status,
      jobUrl: formData.jobUrl.trim(),
      interviewDate: formData.interviewDate || null,
      followUpDate: formData.followUpDate || null,
      jobDescription: formData.jobDescription.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="companyName" className="form-label">
            Company Name<span className="required-mark">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            placeholder="e.g., Frigga Cloud"
            className={`form-control ${errors.companyName ? 'is-invalid' : ''}`}
            value={formData.companyName}
            onChange={handleChange}
          />
          {errors.companyName && <span className="field-error">{errors.companyName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="jobRole" className="form-label">
            Job Role<span className="required-mark">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            placeholder="e.g., MERN Stack Developer Intern"
            className={`form-control ${errors.jobRole ? 'is-invalid' : ''}`}
            value={formData.jobRole}
            onChange={handleChange}
          />
          {errors.jobRole && <span className="field-error">{errors.jobRole}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="jobType" className="form-label">
            Job Type<span className="required-mark">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            className="form-control"
            value={formData.jobType}
            onChange={handleChange}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Application Status<span className="required-mark">*</span>
          </label>
          <select
            id="status"
            name="status"
            className="form-control"
            value={formData.status}
            onChange={handleChange}
          >
            {APPLICATION_STATUSES.map((statusName) => (
              <option key={statusName} value={statusName}>
                {statusName}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            placeholder="e.g., Remote or Bengaluru"
            className="form-control"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="applicationDate" className="form-label">
            Application Date<span className="required-mark">*</span>
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className={`form-control ${errors.applicationDate ? 'is-invalid' : ''}`}
            value={formData.applicationDate}
            onChange={handleChange}
          />
          {errors.applicationDate && (
            <span className="field-error">{errors.applicationDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="interviewDate" className="form-label">
            Interview Date
          </label>
          <input
            id="interviewDate"
            name="interviewDate"
            type="date"
            className="form-control"
            value={formData.interviewDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="followUpDate" className="form-label">
            Follow-up Date
          </label>
          <input
            id="followUpDate"
            name="followUpDate"
            type="date"
            className="form-control"
            value={formData.followUpDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="jobUrl" className="form-label">
            Job Posting URL
          </label>
          <input
            id="jobUrl"
            name="jobUrl"
            type="url"
            placeholder="https://company.com/careers/mern-intern"
            className={`form-control ${errors.jobUrl ? 'is-invalid' : ''}`}
            value={formData.jobUrl}
            onChange={handleChange}
          />
          {errors.jobUrl && <span className="field-error">{errors.jobUrl}</span>}
        </div>

        <div className="form-group full-width">
          <label htmlFor="jobDescription" className="form-label">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            placeholder="Key responsibilities, required skills, stipend/CTC, etc."
            className="form-control"
            value={formData.jobDescription}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="notes" className="form-label">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            placeholder="Recruiter contact, referral details, preparation reminders..."
            className="form-control"
            value={formData.notes}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <Link to={cancelTo} className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Save size={16} />
          <span>{submitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
