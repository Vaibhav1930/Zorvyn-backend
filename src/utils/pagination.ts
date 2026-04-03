export const getPagination = (page?: number, limit?: number) => {
  const safePage = page && page > 0 ? page : 1;
  const safeLimit = limit && limit > 0 && limit <= 100 ? limit : 10;

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
};
