import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Eye,
  MapPin,
  Pencil,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { applicationService } from '../services/applicationService';
import { useToast } from '../hooks/useToast';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showSuccess, showError } = useToast();

  const searchQuery = searchParams.get('search') || '';
  const statusFilter = searchParams.get('status') || '';
  const jobTypeFilter = searchParams.get('jobType') || '';
  const sortOrder = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);
  const [applications, setApplications] = useState([]);

  if (searchQuery !== prevSearchQuery) {
    setPrevSearchQuery(searchQuery);
    if (searchInput.trim() !== searchQuery) {
      setSearchInput(searchQuery);
    }
  }
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search input updates into URL query parameters
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput === searchQuery) return undefined;

    const timer = setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams);
      if (trimmedInput) {
        nextParams.set('search', trimmedInput);
      } else {
        nextParams.delete('search');
      }
      nextParams.delete('page');
      setLoading(true);
      setSearchParams(nextParams);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, searchQuery, searchParams, setSearchParams]);

  // Fetch applications whenever query params or refreshTick change
  useEffect(() => {
    let ignore = false;

    const fetchApplications = async () => {
      try {
        const data = await applicationService.getAll({
          search: searchQuery,
          status: statusFilter,
          jobType: jobTypeFilter,
          sort: sortOrder,
          page,
          limit: 10,
        });
        if (!ignore) {
          setApplications(data.applications || []);
          setPagination(data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, 'Failed to load applications.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      ignore = true;
    };
  }, [searchQuery, statusFilter, jobTypeFilter, sortOrder, page, refreshTick]);

  const updateFilterParam = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== 'All') {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    nextParams.delete('page');
    setLoading(true);
    setSearchParams(nextParams);
  };

  const hasActiveFilters = Boolean(
    searchQuery || statusFilter || jobTypeFilter || sortOrder !== 'newest'
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setLoading(true);
    setSearchParams({});
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRefreshTick((prev) => prev + 1);
  };

  const handlePageChange = (nextPage) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setLoading(true);
    setSearchParams(nextParams);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await applicationService.remove(deleteTarget._id);
      showSuccess(`Deleted ${deleteTarget.companyName} application.`);
      setDeleteTarget(null);
      setLoading(true);
      setRefreshTick((prev) => prev + 1);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p className="page-subtitle">
            Search, filter, sort, and manage all your job and internship applications.
          </p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          <PlusCircle size={16} />
          <span>Add Application</span>
        </Link>
      </div>

      <section className="card" style={{ marginBottom: '20px' }} aria-label="Search and filters">
        <div className="filter-toolbar" style={{ marginBottom: 0 }}>
          <div className="search-input-wrap">
            <Search size={16} className="search-input-icon" />
            <input
              type="text"
              aria-label="Search by company name or job role"
              placeholder="Search company or job role..."
              className="form-control"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setSearchInput('')}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by status"
            className="form-control"
            value={statusFilter}
            onChange={(e) => updateFilterParam('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((statusName) => (
              <option key={statusName} value={statusName}>
                {statusName}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by job type"
            className="form-control"
            value={jobTypeFilter}
            onChange={(e) => updateFilterParam('jobType', e.target.value)}
          >
            <option value="">All Job Types</option>
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort by application date"
            className="form-control"
            value={sortOrder}
            onChange={(e) => updateFilterParam('sort', e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters && !searchInput}
            title="Reset all filters"
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : error ? (
        <div className="card">
          <div className="alert alert-error" role="alert">
            {error}
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleRetry}>
            <RefreshCw size={16} />
            <span>Retry</span>
          </button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={hasActiveFilters ? 'No matching applications' : 'No applications found'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search keyword or clearing your status and job type filters.'
              : 'Start building your pipeline by adding your first internship or job application.'
          }
          action={
            hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                <RotateCcw size={16} />
                <span>Clear Filters</span>
              </button>
            ) : (
              <Link to="/applications/new" className="btn btn-primary">
                <PlusCircle size={16} />
                <span>Add Application</span>
              </Link>
            )
          }
        />
      ) : (
        <div className="card">
          <div className="results-meta-bar">
            <span>
              <strong>{pagination.total}</strong>{' '}
              {pagination.total === 1 ? 'application' : 'applications'} found
            </span>
          </div>

          {/* Desktop & Tablet Table View */}
          <div className="table-wrapper desktop-table-view">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 600 }}>
                      <Link to={`/applications/${item._id}`}>{item.companyName}</Link>
                    </td>
                    <td>{item.jobRole}</td>
                    <td>{item.jobType}</td>
                    <td>{item.location || '—'}</td>
                    <td>{formatDate(item.applicationDate)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions">
                        <Link
                          to={`/applications/${item._id}`}
                          className="btn btn-ghost btn-sm"
                          title="View details"
                          aria-label={`View ${item.companyName}`}
                        >
                          <Eye size={15} />
                        </Link>
                        <Link
                          to={`/applications/${item._id}/edit`}
                          className="btn btn-ghost btn-sm"
                          title="Edit application"
                          aria-label={`Edit ${item.companyName}`}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          title="Delete application"
                          aria-label={`Delete ${item.companyName}`}
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="mobile-cards-view">
            {applications.map((item) => (
              <article key={item._id} className="mobile-app-card">
                <div className="mobile-app-card-top">
                  <div>
                    <Link
                      to={`/applications/${item._id}`}
                      style={{ fontWeight: 700, fontSize: '15px' }}
                    >
                      {item.companyName}
                    </Link>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {item.jobRole}
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mobile-app-card-meta">
                  <span>{item.jobType}</span>
                  <span>
                    <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                    {item.location || 'Remote / Unspecified'}
                  </span>
                  <span>
                    <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                    {formatDate(item.applicationDate)}
                  </span>
                </div>

                <div className="mobile-app-card-actions">
                  <Link to={`/applications/${item._id}`} className="btn btn-secondary btn-sm">
                    <Eye size={14} />
                    <span>View</span>
                  </Link>
                  <Link to={`/applications/${item._id}/edit`} className="btn btn-secondary btn-sm">
                    <Pencil size={14} />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--danger)', marginLeft: 'auto' }}
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="pagination-bar">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
