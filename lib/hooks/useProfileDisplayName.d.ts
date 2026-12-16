import type { User } from "@supabase/supabase-js";

export function useProfileDisplayName(user: User | null | undefined): string;
