import { redirect } from "next/navigation";

import { auth } from "@/auth";
import ManagerDashboard from "@/components/app/ManagerDashboard";

export default async function ManagerPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "manager") {
    redirect("/dashboard");
  }

  return <ManagerDashboard user={session.user} />;
}
