import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { getAllPosts } from "@/lib/posts";

export const metadata = {
  title: "Posts",
};

export default async function PostsPage() {
  const posts = await getAllPosts();

  return (
    <SiteShell>
      <div className="page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Family timeline</p>
            <h1>Posts</h1>
          </div>
        </div>

        {posts.length > 0 ? (
          <div className="timeline">
            {posts.map((post) => (
              <Link
                className="timeline-item"
                href={`/posts/${post.slug}`}
                key={post.slug}
              >
                <span className="post-date">{post.formattedDate}</span>
                <span>
                  <h2>{post.title}</h2>
                  {post.excerpt ? <p>{post.excerpt}</p> : null}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No posts have been added yet.</p>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
