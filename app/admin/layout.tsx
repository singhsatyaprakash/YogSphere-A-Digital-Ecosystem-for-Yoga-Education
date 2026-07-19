import { redirect } from "next/navigation";
import {
  LayoutGrid,
  Users,
  BookOpen,
  GraduationCap,
  Layers,
  CreditCard,
  Award,
  Megaphone,
  Ticket,
  LifeBuoy,
  Star,
  Settings,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { avatarSrc } from "@/lib/avatar";
import { Shell, type NavGroup } from "@/components/shell/Shell";

const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Overview", icon: <LayoutGrid /> }],
  },
  {
    label: "Manage",
    items: [
      { href: "/admin/students", label: "Students", icon: <Users /> },
      {
        href: "/admin/courses",
        label: "Courses",
        icon: <BookOpen />,
        matchPrefix: true,
      },
      {
        href: "/admin/teachers",
        label: "Teachers",
        icon: <GraduationCap />,
        matchPrefix: true,
      },
      { href: "/admin/batches", label: "Batches", icon: <Layers /> },
    ],
  },
  {
    label: "Revenue & Trust",
    items: [
      { href: "/admin/payments", label: "Payments", icon: <CreditCard /> },
      { href: "/admin/coupons", label: "Coupons", icon: <Ticket /> },
      { href: "/admin/certificates", label: "Certificates", icon: <Award /> },
      {
        href: "/admin/announcements",
        label: "Announcements",
        icon: <Megaphone />,
      },
      {
        href: "/admin/support",
        label: "Support",
        icon: <LifeBuoy />,
        matchPrefix: true,
      },
      { href: "/admin/reviews", label: "Reviews", icon: <Star /> },
    ],
  },
  {
    label: "System",
    items: [{ href: "/admin/settings", label: "Settings", icon: <Settings /> }],
  },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "admin") redirect("/app");

  await dbConnect();
  const account = await User.findById(session.user.id).select("avatarUrl");

  return (
    <Shell
      navGroups={NAV}
      brandSubtitle="Admin Panel"
      userName={session.user.name ?? "Admin"}
      userAvatarUrl={avatarSrc(session.user.id, account?.avatarUrl)}
      bottomSlot={
        <Link
          href="/app"
          className="flex items-center gap-2.5 rounded-[10px] bg-white/8 px-3 py-2.5 text-[12.5px] font-medium text-white/80 transition-colors hover:bg-white/15"
        >
          <ExternalLink size={15} />
          <span>
            Preview Student App
            <span className="block text-[10.5px] text-white/45">
              See what students see
            </span>
          </span>
        </Link>
      }
    >
      {children}
    </Shell>
  );
}
