import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth/server";

export async function SiteHeaderAuth() {
  const user = await getCurrentUser();
  return <SiteHeader user={user} />;
}
