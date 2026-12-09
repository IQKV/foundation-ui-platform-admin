import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/refunds")({
  component: () => <Outlet />,
});
