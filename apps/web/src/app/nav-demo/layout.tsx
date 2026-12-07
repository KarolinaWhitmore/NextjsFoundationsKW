import { NavShell } from "./nav-shell";
import { RouteFocus } from "./route-focus";

export default function NavDemoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <NavShell>
      <RouteFocus>{children}</RouteFocus>
    </NavShell>
  );
}
