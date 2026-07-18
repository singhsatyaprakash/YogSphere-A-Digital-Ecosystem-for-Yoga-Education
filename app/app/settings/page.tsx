import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { avatarSrc } from "@/lib/avatar";
import { AccountSettingsForm } from "@/components/student/AccountSettingsForm";

export const dynamic = "force-dynamic";

export default async function StudentSettingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  await dbConnect();
  const user = await User.findById(session.user.id);
  if (!user) return null;

  return (
    <AccountSettingsForm
      initialName={user.name}
      email={user.email}
      initialPhone={user.phone ?? ""}
      initialAvatarUrl={avatarSrc(String(user._id), user.avatarUrl)}
    />
  );
}
