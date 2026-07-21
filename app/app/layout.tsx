import { redirect } from "next/navigation";
import {
  LayoutGrid,
  BookOpen,
  Award,
  MessageCircle,
  LifeBuoy,
  Settings,
} from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { avatarSrc } from "@/lib/avatar";
import { Shell, type NavGroup } from "@/components/shell/Shell";
import { SessionEnforcer } from "@/components/shell/SessionEnforcer";

const NAV: NavGroup[] = [
  {
    label: "Learning",
    items: [
      { href: "/app", label: "Dashboard", icon: <LayoutGrid /> },
      {
        href: "/app/courses",
        label: "My Courses",
        icon: <BookOpen />,
        matchPrefix: true,
      },
      {
        href: "/app/certificates",
        label: "Certificates",
        icon: <Award />,
        matchPrefix: true,
      },
    ],
  },
  {
    label: "Connect",
    items: [
      { href: "/app/community", label: "Community", icon: <MessageCircle /> },
      {
        href: "/app/support",
        label: "Help Centre",
        icon: <LifeBuoy />,
        matchPrefix: true,
      },
      { href: "/app/settings", label: "Settings", icon: <Settings /> },
    ],
  },
];

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/app");

  await dbConnect();
  const account = await User.findById(session.user.id).select(
    "avatarUrl activeSessionId"
  );

  // Single-device guard: if this device's sid no longer matches the account's
  // active session, a newer login superseded it — sign this device out.
  if ((account?.activeSessionId ?? null) !== (session.user.sid ?? null)) {
    redirect("/session-ended");
  }

  return (
    <Shell
      navGroups={NAV}
      brandSubtitle="Student Portal"
      userName={session.user.name ?? "Student"}
      userAvatarUrl={avatarSrc(session.user.id, account?.avatarUrl)}
      mobileNav="bottombar"
    >
      <SessionEnforcer />
      {children}
    </Shell>
  );
}
