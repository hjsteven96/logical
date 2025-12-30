import { Sidebar } from "@/components/layout/sidebar";
import { getNavForRole } from "@/config/navigation";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  const navItems = getNavForRole(session.role);
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar items={navItems} role={session.role} userName={session.name} />
      <div className="flex flex-1 flex-col">
        <main className="flex-1 overflow-y-auto px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
