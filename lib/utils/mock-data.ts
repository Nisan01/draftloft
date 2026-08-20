import type { ModerationReport } from "@/types/admin";
import type { ArticleSummary } from "@/types/article";
import type { NotificationItem } from "@/types/notification";
import type { PublicUser } from "@/types/user";

export const featuredArticles: ArticleSummary[] = [
  {
    slug: "building-a-reading-ritual",
    title: "Building a reading ritual that survives busy weeks",
    excerpt: "A practical guide to saving, highlighting, and returning to essays without turning reading into another task list.",
    author: "Mira Chen",
    authorSlug: "mira-chen",
    tags: ["reading", "habits"],
    readTime: 6,
    status: "published",
  },
  {
    slug: "notes-from-a-clean-editor",
    title: "Notes from a clean editor",
    excerpt: "Why a calm writing surface can change how drafts develop, and where automation should stay out of the way.",
    author: "Noah Iyer",
    authorSlug: "noah-iyer",
    tags: ["writing", "tools"],
    readTime: 8,
    status: "published",
  },
  {
    slug: "moderation-as-product-design",
    title: "Moderation as product design",
    excerpt: "Healthy communities are designed through queues, roles, recoverable deletes, and transparent reporting paths.",
    author: "Ari Patel",
    authorSlug: "ari-patel",
    tags: ["community", "moderation"],
    readTime: 7,
    status: "published",
  },
  {
    slug: "writer-analytics-that-do-not-distort",
    title: "Writer analytics that do not distort the work",
    excerpt: "A case for measured dashboards focused on retention, resonance, and reader quality over vanity charts.",
    author: "Lena Ortiz",
    authorSlug: "lena-ortiz",
    tags: ["analytics", "publishing"],
    readTime: 5,
    status: "published",
  },
];

export const trendingTopics = [
  { name: "Writing", slug: "writing", count: 128 },
  { name: "Reading", slug: "reading", count: 94 },
  { name: "Community", slug: "community", count: 76 },
  { name: "Publishing", slug: "publishing", count: 61 },
];

export const writers: PublicUser[] = [
  { id: "1", username: "mira-chen", displayName: "Mira Chen", bio: "Essays about attention, reading systems, and creative routines.", role: "writer", followerCount: 1280 },
  { id: "2", username: "noah-iyer", displayName: "Noah Iyer", bio: "Product-minded notes on tools for people who write.", role: "writer", followerCount: 934 },
  { id: "3", username: "ari-patel", displayName: "Ari Patel", bio: "Community operations, moderation, and editorial systems.", role: "writer", followerCount: 701 },
];

export const notifications: NotificationItem[] = [
  { id: "n1", title: "New follower", body: "Mira Chen followed your writing.", unread: true },
  { id: "n2", title: "Comment reply", body: "Noah replied to your comment.", unread: false },
];

export const reports: ModerationReport[] = [
  { id: "r1", targetType: "article", reason: "Possible spam links", status: "pending" },
  { id: "r2", targetType: "comment", reason: "Harassment report", status: "pending" },
];
