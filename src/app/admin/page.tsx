import { connectToDatabase } from "@/lib/mongodb";
import Post, { type IPost } from "@/models/Post";
import Letter from "@/models/Letter";
import OpenWhen, { type IOpenWhen } from "@/models/OpenWhen";
import OpenWhenAdmin from "@/components/admin/OpenWhenAdmin";
import { serializePost } from "@/lib/serialize";
import NewPostForm from "@/components/admin/NewPostForm";
import MessageForm from "@/components/admin/MessageForm";
import PostsList from "@/components/admin/PostsList";
import LogoutButton from "@/components/admin/LogoutButton";
import Inbox from "@/components/admin/Inbox";
import AdminTabs from "@/components/admin/AdminTabs";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await connectToDatabase();
  const [posts, unseenCount, openWhen] = await Promise.all([
    Post.find().sort({ date: -1 }).lean(),
    Letter.countDocuments({ seenAt: null }),
    OpenWhen.find().sort({ createdAt: 1 }).lean<IOpenWhen[]>(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-5 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-4xl text-pink-dark">Admin</h1>
        <LogoutButton />
      </div>

      <AdminTabs
        sections={[
          {
            id: "notes",
            label: "Notes",
            title: "Notes from Ishra",
            badge: unseenCount,
            content: <Inbox initialUnseenCount={unseenCount} />,
          },
          { id: "message", label: "Message", title: "Message for the day", content: <MessageForm /> },
          { id: "post", label: "New post", title: "New post", content: <NewPostForm /> },
          {
            id: "open-when",
            label: "Open when",
            title: "Open when letters",
            content: (
              <OpenWhenAdmin
                letters={openWhen.map((l) => ({
                  id: l._id.toString(),
                  label: l.label,
                  text: l.text,
                  openedAt: l.openedAt ? l.openedAt.toISOString() : null,
                }))}
              />
            ),
          },
          {
            id: "posts",
            label: "Posts",
            title: "All posts",
            content: <PostsList posts={posts.map((p) => serializePost(p as unknown as IPost))} />,
          },
        ]}
      />
    </div>
  );
}
