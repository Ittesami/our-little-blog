import { connectToDatabase } from "@/lib/mongodb";
import Post, { type IPost } from "@/models/Post";
import Message, { type IMessage } from "@/models/Message";
import { serializePost, serializeMessage } from "@/lib/serialize";
import { startOfUtcToday } from "@/lib/date";
import HomeExplorer from "@/components/HomeExplorer";
import DaysTogether from "@/components/DaysTogether";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectToDatabase();

  const [posts, todayMessage, noteDays] = await Promise.all([
    Post.find().sort({ date: -1, createdAt: -1 }).lean(),
    Message.findOne({ date: { $lte: startOfUtcToday() } })
      .sort({ date: -1 })
      .lean(),
    Message.find({ date: { $lte: startOfUtcToday() } })
      .select("date")
      .lean<{ date: Date }[]>(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-4 sm:px-5 sm:py-10">
      <DaysTogether />
      <HomeExplorer
        messageDays={noteDays.map((m) => m.date.toISOString().slice(0, 10))}
        initialPosts={posts.map((p) => serializePost(p as unknown as IPost))}
        initialMessage={todayMessage ? serializeMessage(todayMessage as unknown as IMessage) : null}
      />
    </div>
  );
}
