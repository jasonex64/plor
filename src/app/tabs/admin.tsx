"use client";

import { AdminArea, type AdminPage } from "../admin/admin-area";
import { usePlayer } from "../home";

export function AdminTab({ page }: { page: AdminPage }) {
  const { player } = usePlayer();
  return <AdminArea page={page} admin={player.admin} />;
}
