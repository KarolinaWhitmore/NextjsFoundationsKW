import { Suspense } from "react";

// Mock data fetching functions (staggered latencies to demonstrate streaming)
async function fetchUserProfile(id: string) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return {
    id,
    name: "Demo User",
    email: "demo@example.com",
    joinedAt: "2024-01-15",
  };
}

async function fetchUserStats(_id: string) {
  await new Promise((resolve) => setTimeout(resolve, 400)); // Slower
  return { posts: 42, followers: 1234, following: 567 };
}

async function fetchUserActivity(_id: string) {
  await new Promise((resolve) => setTimeout(resolve, 600)); // Slowest
  return [
    { type: "post", title: "My first post", date: "2024-06-01" },
    { type: "comment", title: "Great article!", date: "2024-06-02" },
    { type: "like", title: "Liked a post", date: "2024-06-03" },
  ];
}

// Separate async components for independent streaming
async function ProfileHeader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await fetchUserProfile(id);

  return (
    <section>
      <h1 className="font-bold text-2xl">{profile.name}</h1>
      <p className="text-white">{profile.email}</p>
    </section>
  );
}

async function ProfileStats({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stats = await fetchUserStats(id);

  return (
    <section className="flex gap-4">
      <div>
        <strong>{stats.posts}</strong> posts
      </div>
      <div>
        <strong>{stats.followers}</strong> followers
      </div>
      <div>
        <strong>{stats.following}</strong> following
      </div>
    </section>
  );
}

async function ProfileActivity({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const activity = await fetchUserActivity(id);

  return (
    <section>
      <h2 className="mb-2 font-semibold text-xl">Recent Activity</h2>
      <ul className="space-y-2">
        {activity.map((item) => (
          <li key={`${item.type}-${item.title}`} className="text-white">
            {item.title}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Minimal skeleton fallbacks that match content shape
function HeaderSkeleton() {
  return (
    <section className="animate-pulse">
      <div className="mb-2 h-8 w-48 rounded bg-gray-200" />
      <div className="h-4 w-32 rounded bg-gray-200" />
    </section>
  );
}

function StatsSkeleton() {
  return (
    <section className="flex animate-pulse gap-4">
      <div className="h-6 w-20 rounded bg-gray-200" />
      <div className="h-6 w-20 rounded bg-gray-200" />
      <div className="h-6 w-20 rounded bg-gray-200" />
    </section>
  );
}

function ActivitySkeleton() {
  return (
    <section className="animate-pulse">
      <div className="mb-2 h-6 w-32 rounded bg-gray-200" />
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-200" />
        <div className="h-4 w-3/4 rounded bg-gray-200" />
      </div>
    </section>
  );
}

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      {/* Each section streams independently as it resolves */}
      <Suspense fallback={<HeaderSkeleton />}>
        <ProfileHeader params={params} />
      </Suspense>

      <Suspense fallback={<StatsSkeleton />}>
        <ProfileStats params={params} />
      </Suspense>

      <Suspense fallback={<ActivitySkeleton />}>
        <ProfileActivity params={params} />
      </Suspense>
    </main>
  );
}
