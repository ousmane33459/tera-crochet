"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { login } from "@/app/admin/actions";

const inputClass =
  "w-full rounded-xl border border-line bg-ivory px-4 py-3 text-sm outline-none transition focus:border-cocoa";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Adresse e-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="primary-button w-full justify-center disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
        {!pending && <ArrowRight size={16} />}
      </button>
    </form>
  );
}