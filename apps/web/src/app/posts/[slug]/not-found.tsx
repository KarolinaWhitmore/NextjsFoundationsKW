import Link from "next/link";
import { ParticleStage } from "@/components/particle-stage";

export default function PostNotFound() {
  return (
    <ParticleStage layout="above">
      <h1 className="mb-4 font-bold text-4xl text-white">Post Not Found</h1>
      <p className="mb-4 text-white">
        The blog post you&apos;re looking for doesn&apos;t exist.
      </p>
      <p className="mb-6 text-sm text-white">
        This is the nested not-found.tsx in /posts/[slug]/
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/posts"
          className="rounded-full bg-white px-6 py-2.5 font-medium text-[#0f0e47] transition hover:bg-fuchsia-100"
        >
          Browse Posts
        </Link>
        <Link
          href="/"
          className="rounded-full border border-white bg-black px-6 py-2.5 font-medium text-white transition hover:bg-white/10"
        >
          Go Home
        </Link>
      </div>
    </ParticleStage>
  );
}
