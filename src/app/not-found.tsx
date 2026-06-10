import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center flex flex-col items-center gap-4">
      <div className="text-5xl">🧭</div>
      <h1 className="font-display text-3xl font-bold">Page not found</h1>
      <p className="muted max-w-sm">
        The page you&apos;re looking for has wandered off. Let&apos;s get you back
        on the map.
      </p>
      <Link href="/" className="btn btn-primary">
        Back home
      </Link>
    </div>
  );
}
