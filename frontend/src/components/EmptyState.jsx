import { Briefcase } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Briefcase,
  title,
  description,
  action,
}) {
  return (
    <div className="card empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
