const variants = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-700',
  indigo: 'bg-indigo-100 text-indigo-800',
};

export default function Badge({ label, variant = 'gray', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant] || variants.gray}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${variant === 'green' ? 'bg-green-500' : variant === 'red' ? 'bg-red-500' : variant === 'yellow' ? 'bg-yellow-500' : 'bg-gray-400'}`}
        />
      )}
      {label}
    </span>
  );
}
