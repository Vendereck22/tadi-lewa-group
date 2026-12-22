import type { Metadata } from "next";
import { MemberForm } from "@/components/admin/team/member-form";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { saveMember } from "@/lib/actions/admin-team";
import { requireAdmin } from "@/lib/admin/auth";
import { getPhotoOptions } from "@/lib/admin/media-data";

export const metadata: Metadata = { title: "Nouveau membre" };

export default async function NewMemberPage() {
  await requireAdmin();
  return (
    <MemberForm
      photos={await getPhotoOptions()}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveMember}
    />
  );
}
