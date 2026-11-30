import { Badge } from './Badge';

const STATUS_TONE = {
  Active: 'emerald',
  'Expiring Soon': 'amber',
  Expired: 'rose',
  Frozen: 'sky',
};

export function StatusBadge({ status }) {
  return (
    <Badge tone={STATUS_TONE[status] || 'emerald'} dot>
      {status}
    </Badge>
  );
}
