export const DONOR_BATCH_SIZE = 12;

export function donorBatch(donors, pagination, filterKey) {
  const limit = pagination.filterKey === filterKey ? pagination.limit : DONOR_BATCH_SIZE;
  return { items: donors.slice(0, limit), remaining: Math.max(0, donors.length - limit) };
}

export function nextDonorBatch(pagination, filterKey) {
  return {
    filterKey,
    limit: (pagination.filterKey === filterKey ? pagination.limit : DONOR_BATCH_SIZE) + DONOR_BATCH_SIZE,
  };
}
