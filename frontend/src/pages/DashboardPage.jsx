import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  PlusCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { useAuth } from '../hooks/useAuth';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate, getErrorMessage } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const STATUS_BAR_CLASS = {
  Applied: 'status-applied',
  'Under Review': 'status-under-review',
  'Interview Scheduled': 'status-interview-scheduled',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
  Withdrawn: 'status-withdrawn',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchStats = async () => {
      try {
        const data = await applicationService.getStats();
        if (!ignore) {
          setStats(data);
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      ignore = true;
    };
  }, [refreshTick]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRefreshTick((prev) => prev + 1);
  };

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleRetry}>
          <RefreshCw size={16} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const total = stats?.total || 0;
  const applied = stats?.applied || 0;
  const underReview = stats?.underReview || 0;
  const interviewsScheduled = stats?.interviewsScheduled || 0;
  const selected = stats?.selected || 0;
  const rejected = stats?.rejected || 0;
  const byStatus = stats?.byStatus || {};
  const recentApplications = stats?.recentApplications || [];

  const activePipeline = applied + underReview + interviewsScheduled;
  const interviewRate = total > 0 ? Math.round(((interviewsScheduled + selected) / total) * 100) : 0;

  const summaryCards = [
    {
      label: 'Total Applications',
      value: total,
      to: '/applications',
      icon: Briefcase,
      iconBg: 'var(--primary-soft)',
      iconColor: 'var(--primary)',
    },
    {
      label: 'Applied',
      value: applied,
      to: '/applications?status=Applied',
      icon: FileCheck2,
      iconBg: 'var(--info-bg)',
      iconColor: 'var(--info)',
    },
    {
      label: 'Interviews Scheduled',
      value: interviewsScheduled,
      to: '/applications?status=Interview%20Scheduled',
      icon: CalendarClock,
      iconBg: 'var(--purple-bg)',
      iconColor: 'var(--purple)',
    },
    {
      label: 'Selected',
      value: selected,
      to: '/applications?status=Selected',
      icon: CheckCircle2,
      iconBg: 'var(--success-bg)',
      iconColor: 'var(--success)',
    },
    {
      label: 'Rejected',
      value: rejected,
      to: '/applications?status=Rejected',
      icon: XCircle,
      iconBg: 'var(--danger-bg)',
      iconColor: 'var(--danger)',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name || 'Student'}</h1>
          <p className="page-subtitle">
            Here is an overview of your internship and job search progress.
          </p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          <PlusCircle size={16} />
          <span>Add Application</span>
        </Link>
      </div>

      <section className="stats-grid" aria-label="Application summary">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="stat-card stat-card-link">
              <div>
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
              </div>
              <span
                className="stat-icon"
                style={{ backgroundColor: card.iconBg, color: card.iconColor }}
              >
                <Icon size={20} />
              </span>
            </Link>
          );
        })}
      </section>

      {total === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications tracked yet"
          description="Add your first internship or job application to unlock status statistics, interview reminders, and pipeline tracking."
          action={
            <Link to="/applications/new" className="btn btn-primary">
              <PlusCircle size={16} />
              <span>Add Your First Application</span>
            </Link>
          }
        />
      ) : (
        <div className="dashboard-grid">
          <section className="card">
            <div className="card-header">
              <h3 className="card-title">Status Distribution</h3>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                {total} total
              </span>
            </div>

            <div className="distribution-list">
              {APPLICATION_STATUSES.map((statusName) => {
                const count = byStatus[statusName] || 0;
                const percent = total > 0 ? Math.round((count / total) * 100) : 0;

                return (
                  <div key={statusName}>
                    <div className="distribution-meta">
                      <span>{statusName}</span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {count} ({percent}%)
                      </span>
                    </div>
                    <div className="distribution-bar-track">
                      <div
                        className={`distribution-bar-fill ${STATUS_BAR_CLASS[statusName] || ''}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mini-metrics">
              <div className="mini-metric-box">
                <div className="mini-metric-label">Active Pipeline</div>
                <div className="mini-metric-value">{activePipeline}</div>
              </div>
              <div className="mini-metric-box">
                <div className="mini-metric-label">Interview / Offer Rate</div>
                <div className="mini-metric-value">{interviewRate}%</div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Applications</h3>
              <Link
                to="/applications"
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--primary)' }}
              >
                <span>View all</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Company &amp; Role</th>
                    <th>Type</th>
                    <th>Applied</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApplications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <Link
                          to={`/applications/${app._id}`}
                          style={{ fontWeight: 600, color: 'var(--text-primary)' }}
                        >
                          {app.companyName}
                        </Link>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {app.jobRole}
                        </div>
                      </td>
                      <td>{app.jobType}</td>
                      <td>{formatDate(app.applicationDate)}</td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
