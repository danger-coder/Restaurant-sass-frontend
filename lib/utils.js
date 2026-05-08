/**
 * Format amount in Nepali Rupees
 * Uses Indian number formatting (1,23,456) also common in Nepal
 */
export function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString('en-IN')}`;
}

/**
 * Format date for display
 */
export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format date for input[type=date] value (YYYY-MM-DD)
 */
export function toInputDate(date) {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
}

/**
 * Get today's date as YYYY-MM-DD for input defaults
 */
export function today() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Export array of objects to CSV and trigger download
 */
export function exportToCSV(data, headers, filename) {
  const rows = data.map((row) => headers.map((h) => `"${(row[h.key] ?? '').toString().replace(/"/g, '""')}"`).join(','));
  const csvContent = [headers.map((h) => `"${h.label}"`).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'export.csv';
  a.click();
  URL.revokeObjectURL(url);
}
