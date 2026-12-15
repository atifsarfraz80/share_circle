// Values must match the enums in server/prisma/schema.prisma (and docs/DATABASE.md).
export const CATEGORIES = [
  { value: 'TOOLS', label: 'Tools' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'BOOKS', label: 'Books' },
  { value: 'SPORTS_OUTDOORS', label: 'Sports & Outdoors' },
  { value: 'KITCHEN', label: 'Kitchen' },
  { value: 'HOME', label: 'Home' },
  { value: 'OTHER', label: 'Other' },
];

export const CONDITIONS = [
  { value: 'NEW', label: 'New', hint: 'Unused or in original packaging' },
  { value: 'LIKE_NEW', label: 'Like new', hint: 'Lightly used with no visible wear' },
  { value: 'GOOD', label: 'Good', hint: 'Works reliably with normal signs of use' },
  { value: 'FAIR', label: 'Fair', hint: 'Fully functional with noticeable wear' },
];

export const REQUEST_STATUS_META = {
  PENDING: {
    label: 'Pending',
    variant: 'warning',
    borrowerHint: 'Waiting for the owner to review your dates.',
    ownerHint: 'Review the dates and approve or decline this request.',
  },
  APPROVED: {
    label: 'Approved',
    variant: 'success',
    borrowerHint: 'Approved by the owner. Coordinate handoff for the start date.',
    ownerHint: 'Once handed over, mark this item as collected.',
  },
  ACTIVE: {
    label: 'Active',
    variant: 'info',
    borrowerHint: 'Currently borrowed. Return by the agreed end date.',
    ownerHint: 'Currently with the borrower. Mark returned once handed back.',
  },
  RETURNED: {
    label: 'Returned',
    variant: 'neutral',
    borrowerHint: 'Completed and returned to the owner.',
    ownerHint: 'Item returned. Sharing cycle complete.',
  },
  DECLINED: {
    label: 'Declined',
    variant: 'danger',
    borrowerHint: 'The owner could not approve these dates.',
    ownerHint: 'You declined this borrowing request.',
  },
  CANCELLED: {
    label: 'Cancelled',
    variant: 'neutral',
    borrowerHint: 'You cancelled this request.',
    ownerHint: 'The borrower cancelled this request.',
  },
};

const labelOf = (list, value) => list.find((entry) => entry.value === value)?.label ?? value;

export const categoryLabel = (value) => labelOf(CATEGORIES, value);
export const conditionLabel = (value) => labelOf(CONDITIONS, value);

export function formatFee(item) {
  return item.feeType === 'PAID' ? `Rs ${item.feePerDay} / day` : 'Free to borrow';
}

export function formatFeeShort(item) {
  return item.feeType === 'PAID' ? `Rs ${item.feePerDay}/day` : 'Free';
}

export function formatCalendarDate(date) {
  if (!date) return '—';
  const dateOnly = String(date).slice(0, 10);
  const [year, month, day] = dateOnly.split('-').map(Number);
  if (!year || !month || !day) return dateOnly;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatTimestampDate(timestamp) {
  if (!timestamp) return '—';
  const dt = new Date(timestamp);
  if (Number.isNaN(dt.getTime())) return String(timestamp);
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Karachi',
  }).format(dt);
}

export function countInclusiveDays(startDate, endDate) {
  if (!startDate || !endDate || endDate < startDate) return 0;
  const start = new Date(`${String(startDate).slice(0, 10)}T00:00:00Z`);
  const end = new Date(`${String(endDate).slice(0, 10)}T00:00:00Z`);
  const diff = Math.round((end - start) / 86400000);
  return diff >= 0 ? diff + 1 : 0;
}

export function getTodayPakistan() {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Karachi',
  });
}
