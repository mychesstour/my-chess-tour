import { redirect } from "next/navigation";
import type { Metadata } from "next";
import NavBar from "@/components/NavBar";
import PlayerDashboardShell from "@/app/my/_components/PlayerDashboardShell";
import { getAuthClaims } from "@/services/supabase/permission";
import { GET as getProfile } from "@/app/api/v1/profile/route";
import { callRoute } from "@/lib/http/call-route";
import ProfileClient from "./_components/ProfileClient";
import type { PlayerProfile } from "@/app/profile/types";

export const metadata: Metadata = {
  title: "Settings",
  description: "View and edit your chess player profile.",
};

async function fetchProfile(): Promise<PlayerProfile | null> {
  try {
    const res = await callRoute(getProfile, "/api/v1/profile");
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

export default async function SettingsPage() {
  const claims = await getAuthClaims();

  if (!claims) {
    redirect("/auth/login");
  }

  const profile = await fetchProfile();

  if (!profile) {
    redirect("/auth/login");
  }

  return (
    <div className="bg-bg-base flex-1">
      <NavBar />
      <PlayerDashboardShell>
        <ProfileClient profile={profile} />
      </PlayerDashboardShell>
    </div>
  );
}
