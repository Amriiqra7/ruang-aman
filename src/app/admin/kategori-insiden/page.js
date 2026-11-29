"use client";

import CategoryManager from "@/components/dashboard/CategoryManager";
import { PageHeader } from "@/components/dashboard/PortalUI";
import { superAdminService } from "@/services/services";

// Super Admin owns the master list, so nothing here is read-only.
export default function AdminKategoriInsidenPage() {
  return (
    <>
      <PageHeader />
      <CategoryManager
        showTitle={false}
        emptyTitle="Belum ada kategori"
        emptyDescription="Tambahkan jenis kejadian agar pelapor bisa mengklasifikasikan laporannya."
        addLabel="Kategori baru"
        service={{
          list: () => superAdminService.incidentCategories(),
          create: (body) => superAdminService.createIncidentCategory(body),
          update: (id, body) =>
            superAdminService.updateIncidentCategory(id, body),
          remove: (id) => superAdminService.deleteIncidentCategory(id),
        }}
      />
    </>
  );
}
