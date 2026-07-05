import { MessageCircle, Megaphone, Pin, Camera, PlaySquare } from "lucide-react";
import { dbConnect } from "@/lib/db";
import { Announcement } from "@/models/Announcement";
import { getSettings } from "@/models/Settings";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  await dbConnect();
  const [announcements, settings] = await Promise.all([
    Announcement.find({ audience: "all" })
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50),
    getSettings(),
  ]);

  const links = [
    settings.whatsappCommunityUrl && {
      label: "WhatsApp Community",
      description: "Join the student WhatsApp group for daily support",
      href: settings.whatsappCommunityUrl,
      icon: <MessageCircle size={18} />,
      color: "bg-wa-green-soft text-wa-green-dark",
    },
    settings.instagramUrl && {
      label: "Instagram",
      description: "Practice inspiration and school updates",
      href: settings.instagramUrl,
      icon: <Camera size={18} />,
      color: "bg-[#fbe9e3] text-[#c15a2f]",
    },
    settings.youtubeUrl && {
      label: "YouTube",
      description: "Free classes and talks from our teachers",
      href: settings.youtubeUrl,
      icon: <PlaySquare size={18} />,
      color: "bg-[#fbe7e6] text-[#b0413e]",
    },
  ].filter(Boolean) as {
    label: string;
    description: string;
    href: string;
    icon: React.ReactNode;
    color: string;
  }[];

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {/* Announcements feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone size={16} className="text-saffron" /> Announcements
          </CardTitle>
        </CardHeader>
        <CardBody className="space-y-5">
          {announcements.length === 0 ? (
            <p className="text-[13px] text-ink-muted">
              Nothing here yet — announcements from the school will appear
              here.
            </p>
          ) : (
            announcements.map((a) => (
              <div
                key={String(a._id)}
                className="border-b border-sand pb-5 last:border-0 last:pb-0"
              >
                <div className="mb-1 flex items-center gap-2">
                  {a.pinned && <Pin size={13} className="text-saffron" />}
                  <p className="text-[14.5px] font-bold text-navy">{a.title}</p>
                </div>
                <p className="mb-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-ink-soft">
                  {a.body}
                </p>
                <p className="text-[11.5px] text-ink-muted">
                  {formatDate(a.createdAt)}
                </p>
              </div>
            ))
          )}
        </CardBody>
      </Card>

      {/* Community links */}
      <aside className="space-y-4">
        {links.length === 0 ? (
          <Card className="p-5">
            <p className="text-[13px] text-ink-muted">
              Community links will appear here once the school adds them.
            </p>
          </Card>
        ) : (
          links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 rounded-[14px] border border-sand bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-lg"
            >
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-full ${link.color}`}
              >
                {link.icon}
              </span>
              <span>
                <p className="text-[14px] font-bold text-navy">{link.label}</p>
                <p className="text-[12px] text-ink-muted">
                  {link.description}
                </p>
              </span>
            </a>
          ))
        )}
      </aside>
    </div>
  );
}
