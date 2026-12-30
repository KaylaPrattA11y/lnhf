const existingServices = [
  'Bartending',
  'Catering',
  'Decor',
  'DJs and Entertainment',
  'Florist',
  'Hair and Makeup',
  'Officiants',
  'Photography',
  'Transportation',
  'Videography',
  'Wedding Coordination',
  'Other',
];

export function normalizeVendorService(value: string): string {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  const existing = existingServices.find((service) => service.toLowerCase() === trimmed.toLowerCase());
  if (existing) return existing;

  return trimmed.toLowerCase().replace(/(^|[^\p{L}\p{N}])\p{L}/gu, (letter) => letter.toUpperCase());
}

export function compareVendorServices(left: string, right: string): number {
  const leftRank = existingServices.indexOf(left);
  const rightRank = existingServices.indexOf(right);
  if (leftRank !== -1 || rightRank !== -1) {
    return (leftRank === -1 ? existingServices.length : leftRank)
      - (rightRank === -1 ? existingServices.length : rightRank);
  }
  return left.localeCompare(right);
}
