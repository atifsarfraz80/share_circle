import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  PackageCheck,
  XCircle,
} from 'lucide-react';
import { REQUEST_STATUS_META } from '../../constants/items.js';

export function Badge({ variant = 'brand', dot = false, icon: Icon = null, children, className = '' }) {
  return (
    <span className={`sc-badge sc-badge--${variant} ${className}`.trim()}>
      {dot && <span className="sc-badge__dot" aria-hidden="true" />}
      {Icon && <Icon aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

const STATUS_ICONS = {
  PENDING: Clock,
  APPROVED: CheckCircle2,
  ACTIVE: PackageCheck,
  RETURNED: CheckCircle2,
  DECLINED: XCircle,
  CANCELLED: XCircle,
};

export function RequestStatusBadge({ status, isOverdue = false }) {
  const meta = REQUEST_STATUS_META[status] || { label: status, variant: 'neutral' };
  const Icon = STATUS_ICONS[status] || Info;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <Badge variant={meta.variant} icon={Icon}>
        {meta.label}
      </Badge>
      {isOverdue && (
        <Badge variant="danger" icon={AlertTriangle}>
          Overdue
        </Badge>
      )}
    </span>
  );
}

const ALERT_ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

export function Alert({ variant = 'info', title, children, action = null, className = '' }) {
  const Icon = ALERT_ICONS[variant] || Info;
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div className={`sc-alert sc-alert--${variant} ${className}`.trim()} role={role}>
      <span className="sc-alert__icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="sc-alert__body">
        {title && <div className="sc-alert__title">{title}</div>}
        <div>{children}</div>
        {action && <div className="sc-alert__actions">{action}</div>}
      </div>
    </div>
  );
}
