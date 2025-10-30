/**
 * Safely formats a date string or Date object to a localized string
 * Returns a fallback string if the date is invalid
 */
export function safeFormatDate(
  date: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = {},
  fallback: string = 'Invalid Date'
): string {
  if (!date) {
    return fallback;
  }

  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if the date is invalid
    if (isNaN(dateObj.getTime())) {
      return fallback;
    }

    // Default options for time formatting
    const defaultOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };

    return dateObj.toLocaleString(undefined, defaultOptions);
  } catch (error) {
    console.warn('Error formatting date:', error, 'Original date:', date);
    return fallback;
  }
}

/**
 * Safely formats a date string or Date object to a localized time string
 * Returns a fallback string if the date is invalid
 */
export function safeFormatTime(
  date: string | Date | null | undefined,
  fallback: string = 'Invalid Time'
): string {
  return safeFormatDate(date, {
    hour: '2-digit',
    minute: '2-digit'
  }, fallback);
}

/**
 * Safely formats a date string or Date object to a localized date string
 * Returns a fallback string if the date is invalid
 */
export function safeFormatDateOnly(
  date: string | Date | null | undefined,
  fallback: string = 'Invalid Date'
): string {
  return safeFormatDate(date, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }, fallback);
}

/**
 * Safely formats a date string or Date object to a localized date and time string
 * Returns a fallback string if the date is invalid
 */
export function safeFormatDateTime(
  date: string | Date | null | undefined,
  fallback: string = 'Invalid Date'
): string {
  return safeFormatDate(date, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }, fallback);
}