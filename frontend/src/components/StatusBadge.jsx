import { STATUS_BADGE_MAP } from '../utils/constants';

export default function StatusBadge({ status }) {
  const badgeClass = STATUS_BADGE_MAP[status] || 'badge-neutral';
  return <span className={`status-badge ${badgeClass}`}>{status}</span>;
}
