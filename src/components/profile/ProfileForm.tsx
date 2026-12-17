"use client";
import { useState } from "react";
import { COUNTRIES, UNIVERSITIES } from "@/lib/demo/players";

export const USERNAME_RE = /^[a-zA-Z0-9_.]{3,20}$/;

export interface ProfileFields {
  username: string;
  country: string | null;
  university: string | null;
}

export function ProfileForm({ initial, submitLabel, onSubmit }: { initial?: ProfileFields; submitLabel: string; onSubmit: (v: ProfileFields) => void }) {
  const [username, setUsername] = useState(initial?.username ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [university, setUniversity] = useState(initial?.university ?? "");
  const valid = USERNAME_RE.test(username);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit({ username, country: country || null, university: university || null });
      }}
    >
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold">Username</label>
        <input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
          maxLength={20}
          autoComplete="username"
          autoCapitalize="none"
          placeholder="e.g. mossfinder"
          aria-describedby="username-help"
          className="h-14 w-full rounded-2xl border border-line bg-surface px-4 text-lg outline-none placeholder:text-faint focus:border-lime"
        />
        <p id="username-help" className={`mt-1.5 text-xs ${username && !valid ? "text-danger" : "text-faint"}`}>
          3–20 letters, numbers, dots or underscores. Shown on leaderboards.
        </p>
      </div>
      <div>
        <label htmlFor="country" className="mb-1.5 block text-sm font-semibold">Country <span className="font-normal text-faint">(optional)</span></label>
        <select id="country" value={country} onChange={(e) => setCountry(e.target.value)} className="h-14 w-full rounded-2xl border border-line bg-surface px-4">
          <option value="">Prefer not to say</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="university" className="mb-1.5 block text-sm font-semibold">University <span className="font-normal text-faint">(optional)</span></label>
        <select id="university" value={university} onChange={(e) => setUniversity(e.target.value)} className="h-14 w-full rounded-2xl border border-line bg-surface px-4">
          <option value="">None</option>
          {UNIVERSITIES.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <p className="mt-1.5 text-xs text-faint">Used for campus rankings only. Not affiliated with or endorsed by any school.</p>
      </div>
      <button type="submit" disabled={!valid} className="min-h-14 w-full rounded-full bg-lime font-display text-lg font-bold text-ink transition active:scale-[0.98] disabled:opacity-40">
        {submitLabel}
      </button>
    </form>
  );
}
