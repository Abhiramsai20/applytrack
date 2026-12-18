import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { applicationService } from '../services/applicationService';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../utils/formatters';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let ignore = false;

    const fetchApplication = async () => {
      try {
        const record = await applicationService.getById(id);
        if (!ignore) {
          setApplication(record);
          setLoadError('');
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(getErrorMessage(err, 'Unable to load application details.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchApplication();

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerError('');

    try {
      await applicationService.update(id, payload);
      showSuccess('Application updated successfully.');
      navigate(`/applications/${id}`);
    } catch (err) {
      setServerError(getErrorMessage(err, 'Failed to update application.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application..." />;
  }

  if (loadError) {
    return (
      <div className="card">
        <div className="alert alert-error" role="alert">
          {loadError}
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
          <h1>Edit Application</h1>
          <p className="page-subtitle">
            {application.companyName} — {application.jobRole}
          </p>
        </div>
        <Link to={`/applications/${id}`} className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Details</span>
        </Link>
      </div>

      <div className="card">
        <ApplicationForm
          key={application._id}
          initialValues={application}
          onSubmit={handleUpdate}
          submitLabel="Update Application"
          submitting={submitting}
          serverError={serverError}
          cancelTo={`/applications/${id}`}
        />
      </div>
    </div>
  );
}
