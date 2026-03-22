export const applyQuery = (data: any[], params: URLSearchParams) => {
  let result = [...data];

  params.forEach((value, key) => {
    if (!['page', 'limit', 'sort', 'order', 'search'].includes(key)) {
      result = result.filter(item =>
        String(item[key]).toLowerCase() === value.toLowerCase()
      );
    }
  });

  const search = params.get('search');
  if (search) {
    result = result.filter(item =>
      Object.values(item).some(val =>
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );
  }

  const sort = params.get('sort');
  const order = params.get('order') || 'asc';

  if (sort) {
    result.sort((a, b) => {
      const valA = a[sort];
      const valB = b[sort];

      if (typeof valA === 'string') {
        return order === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      return order === 'asc' ? valA - valB : valB - valA;
    });
  }

  const page = parseInt(params.get('page') || '1');
  const limit = parseInt(params.get('limit') || '10');

  const start = (page - 1) * limit;
  const paginated = result.slice(start, start + limit);

  return {
    content: paginated,
    totalElements: result.length,
    page,
    limit,
    totalPages: Math.ceil(result.length / limit)
  };
};