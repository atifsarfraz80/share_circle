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
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like new' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
];

const labelOf = (list, value) => list.find((entry) => entry.value === value)?.label ?? value;

export const categoryLabel = (value) => labelOf(CATEGORIES, value);
export const conditionLabel = (value) => labelOf(CONDITIONS, value);

export function formatFee(item) {
  return item.feeType === 'PAID' ? `Rs ${item.feePerDay} / day` : 'Free';
}
