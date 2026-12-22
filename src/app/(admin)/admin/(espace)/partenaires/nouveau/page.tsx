import type { Metadata } from "next";
import { PartnerForm } from "@/components/admin/partners/partner-form";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { previewLogo, savePartner } from "@/lib/actions/admin-partners";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Nouveau partenaire" };

export default async function NewPartnerPage() {
  await requireAdmin();
  return (
    <PartnerForm
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onPreview={previewLogo}
      onSave={savePartner}
    />
  );
}
