import Link from "next/link";
import { ParticleStage } from "@/components/particle-stage";

export default function NotFound() {
  return (
    <ParticleStage layout="stacked">
      <h1 className="mb-4 font-semibold text-7xl text-white tracking-tight">
        404
      </h1>
      <p className="mb-3 font-mono text-fuchsia-200/80 text-xs uppercase tracking-[0.35em]">
        Page not found
      </p>
      <p className="mb-8 max-w-md text-fuchsia-100/70">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/"
        className="rounded-full bg-white px-6 py-2.5 font-medium text-[#0f0e47] transition hover:bg-fuchsia-100"
      >
        Go home
      </Link>
    </ParticleStage>
  );
}
