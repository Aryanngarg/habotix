"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Upload, User } from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ME";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProfilePage() {
  const { profile, updateProfile, customWallpaper, setCustomWallpaper } =
    useLumen();

  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [calorieTarget, setCalorieTarget] = useState(
    String(profile.dailyCalorieTarget)
  );
  const [isEditing, setIsEditing] = useState(true);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setRole(profile.role);
    setCalorieTarget(String(profile.dailyCalorieTarget));
  }, [profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      role,
      dailyCalorieTarget: Number(calorieTarget) || 2000,
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomWallpaper(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            Habotix · Account &amp; Preferences
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Your <span className="italic text-accent">Profile</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-pill ember-glass hover:border-rim-active font-sans text-ui-13 text-text-hi"
        >
          <Pencil className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} />
          <span>{isEditing ? "Preview Mode" : "Edit Profile"}</span>
        </button>
      </div>

      {/* Profile Header Card */}
      <section className="rounded-panel ember-glass p-6 flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-full shrink-0 flex items-center justify-center font-serif text-display-24 text-accent-ink shadow-amber"
          style={{
            background: "linear-gradient(135deg, #F59E0B 0%, #E11D48 100%)",
          }}
        >
          {getInitials(name)}
        </div>
        <div className="min-w-0">
          <h2 className="font-serif text-display-24 text-text-hi truncate">
            {name || "Your Profile"}
          </h2>
          <p className="font-sans text-ui-13 text-text-md truncate">
            {role || "Second Brain"} · {Number(calorieTarget) || 2000} kcal daily target
          </p>
        </div>
      </section>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-panel ember-glass p-6 flex flex-col gap-5"
      >
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-accent" strokeWidth={1.6} />
          <h3 className="font-sans text-ui-14 font-semibold text-text-hi">
            Edit Profile Details
          </h3>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-name"
            className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md"
          >
            Display Name
          </label>
          <input
            id="profile-name"
            type="text"
            disabled={!isEditing}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name..."
            className="h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60 disabled:opacity-65"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-role"
            className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md"
          >
            Role / Bio
          </label>
          <input
            id="profile-role"
            type="text"
            disabled={!isEditing}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Founder, Engineer, Researcher"
            className="h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60 disabled:opacity-65"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-calories"
            className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md"
          >
            Daily Calorie Target (kcal)
          </label>
          <input
            id="profile-calories"
            type="number"
            min={800}
            max={6000}
            disabled={!isEditing}
            value={calorieTarget}
            onChange={(e) => setCalorieTarget(e.target.value)}
            className="h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-14 text-text-hi tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/60 disabled:opacity-65"
          />
        </div>

        <div className="pt-2 border-t border-rim flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-pill ember-glass hover:border-rim-active cursor-pointer font-sans text-ui-12 text-text-hi">
              <Upload className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} />
              <span>Change Wallpaper</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleWallpaperUpload}
                className="hidden"
              />
            </label>
            {customWallpaper ? (
              <button
                type="button"
                onClick={() => setCustomWallpaper(null)}
                className="px-3 py-2 rounded-pill ember-glass font-sans text-ui-12 text-text-md hover:text-text-hi"
              >
                Reset
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={!isEditing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber hover:opacity-95 disabled:opacity-50"
          >
            {savedFlag ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.2} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Profile</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
