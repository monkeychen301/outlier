"use client";
import { useState } from "react";
import { LAUNCH_CAMPUS } from "@/config/campuses";
import { COUNTRIES, UNIVERSITIES } from "@/lib/demo/players";

export const USERNAME_RE = /^[a-zA-Z0-9_.]{3,20}$/;

export interface ProfileFields {
  username: string;
  country: string | null;
  university: string | null;
}

/** `simple` is the onboarding version: a name and a campus pick, nothing else. */
export function ProfileForm({ initial, submitLabel, onSubmit, simple = false }: { initial?: ProfileFields; submitLabel: string; onSubmit: (v: ProfileFields) => void; simple?: boolean }) {
  const [username, setUsername] = useState(initial?.username ?? "");
  const [country, setCountry] = useState(initial?.country ?? (simple ? "US" : ""));
  const [university, setUniversity] = useState(initial?.university ?? (simple ? LAUNCH_CAMPUS.name : ""));
  const [otherSchool, setOtherSchool] = useState(false);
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
          className="h-14 w-full rounded-2xl border-2 border-line bg-surface px-4 text-lg outline-none placeholder:text-faint focus:border-leaf"
        />
        <p id="username-help" className={`mt-1.5 text-xs ${username && !valid ? "text-danger" : "text-faint"}`}>
          3–20 letters, numbers, dots or underscores. Shown on leaderboards.
        </p>
      </div>
      {simple ? (
        <fieldset>
          <legend className="mb-1.5 block text-sm font-semibold">Your campus</legend>
          <div className="flex flex-wrap gap-2">
            {[
              { label: LAUNCH_CAMPUS.name, value: LAUNCH_CAMPUS.name, other: false },
              { label: "Another school", value: "", other: true },
              { label: "Not a student", value: "", other: false },
            ].map((o) => {
              const on = o.other ? otherSchool : !otherSchool && university === o.value;
              return (
                <button key={o.label} type="button" aria-pressed={on} onClick={() => { setOtherSchool(o.other); setUniversity(o.value); }}
                  className={`min-h-12 rounded-full border-2 px-4 font-display font-semibold transition active:scale-95 ${on ? "border-ink bg-forest text-lime" : "border-line bg-surface"}`}>
                  {o.label}
                </button>
              );
            })}
          </div>
          {otherSchool && (
            <select aria-label="School" value={university} onChange={(e) => setUniversity(e.target.value)} className="mt-2 h-14 w-full rounded-2xl border-2 border-line bg-surface px-4">
              <option value="">Pick your school</option>
              {UNIVERSITIES.filter((u) => u !== LAUNCH_CAMPUS.name).map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          )}
          <p className="mt-1.5 text-xs text-faint">Unlocks campus prompts and your campus leaderboard. Outlier is independent and not affiliated with any school.</p>
        </fieldset>
      ) : (
        <>
      <div>
        <label htmlFor="country" className="mb-1.5 block text-sm font-semibold">Country <span className="font-normal text-faint">(optional)</span></label>
        <select id="country" value={country} onChange={(e) => setCountry(e.target.value)} className="h-14 w-full rounded-2xl border-2 border-line bg-surface px-4">
          <option value="">Prefer not to say</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="university" className="mb-1.5 block text-sm font-semibold">Campus <span className="font-normal text-faint">(optional)</span></label>
        <select id="university" value={university} onChange={(e) => setUniversity(e.target.value)} className="h-14 w-full rounded-2xl border-2 border-line bg-surface px-4">
          <option value="">None</option>
          {UNIVERSITIES.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <p className="mt-1.5 text-xs text-faint">Used for campus rankings only. Not affiliated with or endorsed by any school.</p>
      </div>
        </>
      )}
      <button type="submit" disabled={!valid} className="pop min-h-16 w-full rounded-full border-[3px] border-ink bg-lime font-display text-xl font-semibold text-ink disabled:opacity-40">
        {submitLabel}
      </button>
    </form>
  );
}
