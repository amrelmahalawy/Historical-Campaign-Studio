import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { getCurrentUser } from "@/lib/auth";
import { commentsFor, postById } from "@/lib/social/queries";
import { excerpt } from "@/lib/social/rules";

/*
  One post with its comments open: where notifications and the Reports page link. A removed
  post is found only by its author and moderators; everyone else gets a 404.
*/

function postId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : null;
}

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const id = postId((await params).id);
  const post = id ? await postById(id, await getCurrentUser()) : null;
  if (!post) return { title: "Post" };
  return { title: `${post.authorName}: ${excerpt(post.body, 50) || "a post"}`, robots: post.removedAt ? { index: false } : undefined };
}

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const id = postId((await params).id);
  if (!id) notFound();
  const me = await getCurrentUser();
  const post = await postById(id, me);
  if (!post) notFound();
  const comments = await commentsFor(id, me);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <p className="text-sm text-muted">
        <Link href="/feed" className="underline-offset-4 hover:underline">
          Feed
        </Link>
        <span aria-hidden> / </span>
        <Link href={`/profile/${post.authorId}`} className="underline-offset-4 hover:underline">
          {post.authorName}
        </Link>
      </p>
      <h1 className="sr-only">Post by {post.authorName}</h1>
      <div className="post-list mt-4">
        <PostCard post={post} signedIn={!!me} commentsOpen initialComments={comments} standalone />
      </div>
    </div>
  );
}
