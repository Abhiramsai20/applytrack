import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { applicationService } from '../services/applicationService';
import { useToast } from '../hooks/useToast';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchDetails = async () => {
      try {
        const record = await applicationService.getById(id);
        if (!ignore) {
          setApplication(record);
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, 'Failed to load application details.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await applicationService.remove(id);
      showSuccess('Application deleted.');
      navigate('/applications');
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete application.'));
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (error || !application) {
    return (
      <div className="card">
        <div className="alert alert-error" role="alert">
          {error || 'Application not found.'}
        </div>
        <Link to="/applications" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Applications</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h1>{application.companyName}</h1>
            <StatusBadge status={application.status} />
          </div>
          <p className="page-subtitle">{application.jobRole}</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/applications" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Back</span>
          </Link>
          <Link to={`/applications/${application._id}/edit`} className="btn btn-primary">
            <Pencil size={16} />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="details-grid">
          <div className="detail-item">
            <div className="detail-label">Job Type</div>
            <div className="detail-value">{application.jobType}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Location</div>
            <div className="detail-value">{application.location || 'Not specified'}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Applied Date</div>
            <div className="detail-value">{formatDate(application.applicationDate)}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Interview Date</div>
            <div className="detail-value">
              {formatDate(application.interviewDate, 'Not scheduled')}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Follow-up Date</div>
            <div className="detail-value">
              {formatDate(application.followUpDate, 'Not set')}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Job Posting Link</div>
            <div className="detail-value">
              {application.jobUrl ? (
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: 'var(--primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>Open Posting</span>
                  <ExternalLink size={14} />
                </a>
              ) : (
                'Not provided'
              )}
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Job Description</h3>
          <p className="detail-prose">
            {application.jobDescription || 'No job description saved.'}
          </p>
        </div>

        <div className="detail-section">
          <h3>Notes</h3>
          <p className="detail-prose">{application.notes || 'No notes added yet.'}</p>
        </div>

        <div
          className="detail-section"
          style={{ fontSize: '12px', color: 'var(--text-muted)' }}
        >
          Last updated on {formatDate(application.updatedAt)}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
