export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
      <div className="mb-6 text-center">
        <span className="text-4xl">🍽️</span>
        <h1 className="mt-2 text-xl font-bold text-gray-800">Restaurant Manager</h1>
        <p className="text-sm text-gray-500">For small restaurants in Kathmandu</p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
