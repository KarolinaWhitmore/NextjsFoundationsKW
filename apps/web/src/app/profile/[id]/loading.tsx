export default function ProfileLoading() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse space-y-6 p-8">
      <section>
        <div className="mb-2 h-8 w-48 rounded bg-gray-200" />
        <div className="h-4 w-32 rounded bg-gray-200" />
      </section>

      <section className="flex gap-4">
        <div className="h-6 w-20 rounded bg-gray-200" />
        <div className="h-6 w-20 rounded bg-gray-200" />
        <div className="h-6 w-20 rounded bg-gray-200" />
      </section>

      <section>
        <div className="mb-2 h-6 w-32 rounded bg-gray-200" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-gray-200" />
          <div className="h-4 w-full rounded bg-gray-200" />
          <div className="h-4 w-3/4 rounded bg-gray-200" />
        </div>
      </section>
    </div>
  );
}
