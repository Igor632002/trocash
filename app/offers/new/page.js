import "../../globals.css";
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth/cookie-server";
import NewOfferPageClient from "./NewOfferPage.client";

export default async function NewOfferPage() {
  const session = await getServerAuthSession();
  if (!session?.id) return redirect('/auth');

  return <NewOfferPageClient />;
}
