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
import { Shell, type NavGroup } from "@/components/shell/Shell";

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

  return (
    <Shell
      navGroups={NAV}
      brandSubtitle="Student Portal"
      userName={session.user.name ?? "Student"}
      mobileNav="bottombar"
    >
      {children}
    </Shell>
  );
}
