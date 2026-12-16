"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useProfileDisplayName(user) {
  const [profileName, setProfileName] = useState({ userId: null, value: "" });
  const fallbackName = [
    user?.user_metadata?.display_name,
    user?.user_metadata?.full_name,
    user?.email?.split("@")[0],
  ].find((name) => typeof name === "string" && name.trim())?.trim() || "";

  useEffect(() => {
    if (!user?.id) {
      setProfileName({ userId: null, value: "" });
      return;
    }

    let active = true;

    async function loadProfileName() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;
        const value = typeof data?.display_name === "string" ? data.display_name.trim() : "";
        if (active) setProfileName({ userId: user.id, value });
      } catch (error) {
        console.error("Failed to load profile display name", error);
        if (active) setProfileName({ userId: user.id, value: "" });
      }
    }

    loadProfileName();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const savedName = profileName.userId === user?.id ? profileName.value : "";
  return savedName || fallbackName;
}
