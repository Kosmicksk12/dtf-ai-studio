import { AppSidebar } from "@/components/AppSidebar";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#08090c] text-zinc-100">
      <AppSidebar />
      <div className="min-h-screen lg:pl-72">
        <div className="min-h-screen pt-40 lg:pt-0">{children}</div>
      </div>
    </div>
  );
}
