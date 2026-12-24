import Link from "next/link";

export default function Footer() {
  return (
    <footer className="safe-bottom mt-auto border-t border-border pt-6 text-center text-xs text-muted">
      <p>
        made with <span className="text-pink-dark">♥</span> for us
      </p>
      <Link
        href="/admin"
        aria-label="Admin"
        className="mx-auto mt-1 flex h-11 w-11 items-center justify-center opacity-40 hover:opacity-100"
      >
        ·
      </Link>
    </footer>
  );
}
