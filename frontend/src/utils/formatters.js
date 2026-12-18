/**
 * Formats an ISO date string into a readable short date (e.g., Dec 16, 2026).
 */
export const formatDate = (value, fallback = '—') => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Converts a stored ISO date into YYYY-MM-DD for HTML <input type="date" />.
 */
export const toInputDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

/**
 * Extracts a user-friendly error message from an Axios/network error.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error?.response) {
    if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
      return 'Unable to reach the server. Please verify the backend API is running.';
    }
    return error?.message || fallback;
  }

  const data = error.response.data;
  if (data?.errors?.length > 0 && (!data.message || data.message === 'Validation failed')) {
    return data.errors[0].message;
  }
  if (data?.message) {
    return data.message;
  }
  return fallback;
};
