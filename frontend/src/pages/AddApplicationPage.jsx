import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import { applicationService } from '../services/applicationService';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../utils/formatters';

export default function AddApplicationPage() {
  const navigate = useNavigate();
  const { showSuccess } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerError('');

    try {
      await applicationService.create(payload);
      showSuccess('Application added successfully.');
      navigate('/applications');
    } catch (err) {
      setServerError(getErrorMessage(err, 'Failed to create application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Add Application</h1>
          <p className="page-subtitle">
            Record a new job or internship application to track its progress.
          </p>
        </div>
        <Link to="/applications" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Applications</span>
        </Link>
      </div>

      <div className="card">
        <ApplicationForm
          onSubmit={handleCreate}
          submitLabel="Add Application"
          submitting={submitting}
          serverError={serverError}
          cancelTo="/applications"
        />
      </div>
    </div>
  );
}
