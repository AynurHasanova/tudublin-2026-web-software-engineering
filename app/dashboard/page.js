import { redirect } from "next/navigation";

import { auth } from "@/auth";
import CustomerDashboard from "@/components/app/CustomerDashboard";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role === "manager") {
    redirect("/manager");
  }

  return <CustomerDashboard user={session.user} />;
}
