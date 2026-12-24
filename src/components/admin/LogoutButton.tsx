"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex min-h-11 items-center rounded-full border border-border px-4 text-xs text-muted transition hover:text-pink-dark active:scale-[0.97]"
    >
      Log out
    </button>
  );
}
