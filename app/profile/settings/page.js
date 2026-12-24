import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth/cookie-server";
import AccountSettings from "./AccountSettings.client";

export const metadata = {
  title: "Account settings | troCASH",
};

export default async function AccountSettingsPage() {
  const session = await getServerAuthSession();
  if (!session?.id) return redirect("/auth");

  return <AccountSettings sessionUser={session} />;
}
