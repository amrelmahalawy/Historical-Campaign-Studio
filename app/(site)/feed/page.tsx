import type { Metadata } from "next";
import Link from "next/link";
import { FeedList } from "@/components/feed-list";
import { PostComposer } from "@/components/post-composer";
import { Empty, PageTitle } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { postsPage } from "@/lib/social/queries";

export const metadata: Metadata = {
  title: "Feed",
  description: "Posts from members of the community, newest first."
};

/*
  The feed (design section 13), under Community. "Following" is the people you follow and you;
  "Everyone" is every member. Newest first; the first page is rendered here, "Load more" pages
  on by cursor. Reading is public; posting needs sign-in.
*/

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  const me = await getCurrentUser();
  const asked = (await searchParams).view;
  // Signed out there is no Following feed: everyone sees Everyone.
  const view: "following" | "everyone" = me && asked !== "everyone" ? "following" : "everyone";
  const page = await postsPage({ kind: view }, me, null);

  const tab = (key: "following" | "everyone", label: string) => (
    <Link
      href={key === "following" ? "/feed" : "/feed?view=everyone"}
      aria-current={view === key ? "page" : undefined}
      className="feed-tab"
      scroll={false}
    >
      {label}
    </Link>
  );

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <PageTitle title="Feed" lead="What members are posting, newest first." />

      {me ? (
        <nav aria-label="Feed" className="feed-tabs mt-8">
          {tab("following", "Following")}
          {tab("everyone", "Everyone")}
        </nav>
      ) : (
        <p className="mt-6 text-muted">
          <a href="/login?next=/feed" className="text-sea underline underline-offset-4">
            Sign in
          </a>{" "}
          to post, react, comment and follow members.
        </p>
      )}

      {me && (
        <div className="mt-8">
          <PostComposer name={me.displayName} />
        </div>
      )}

      <div className="mt-8">
        <FeedList
          scope={view}
          posts={page.posts}
          next={page.next}
          signedIn={!!me}
          empty={
            view === "following" ? (
              <Empty title="Nothing here yet">
                Posts from you and the members you follow show here. Follow members from their service record, or read{" "}
                <Link href="/feed?view=everyone" className="text-sea underline underline-offset-4">
                  everyone&apos;s posts
                </Link>
                .
              </Empty>
            ) : (
              <Empty title="No posts yet">When members post, it shows up here.</Empty>
            )
          }
        />
      </div>
    </div>
  );
}
