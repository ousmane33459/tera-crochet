"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, User } from "lucide-react";

export default function UserMenu({
  email,
  logoutAction,
}: {
  email?: string;
  logoutAction: (formData: FormData) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Ferme le menu en touchant ailleurs ou avec la touche Échap
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Menu du compte"
        className="flex items-center gap-1.5 text-white"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
          <User size={22} strokeWidth={1.8} />
        </span>
        <ChevronDown
          size={18}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl bg-white p-4 text-ink shadow-xl"
        >
          {email && (
            <p className="truncate text-xs text-muted">Connecté : {email}</p>
          )}
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1B2336] py-3 text-sm text-white transition hover:bg-[#2A3550]"
            >
              <LogOut size={16} /> Se déconnecter
            </button>
          </form>
        </div>
      )}
    </div>
  );
}