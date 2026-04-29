import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { getAllPosts } from "@/lib/posts";

export default async function HomePage() {
  const posts = await getAllPosts();
  const recentPosts = posts.slice(0, 3);

  return (
    <SiteShell>
      <div className="page">
        <section className="hero">
          <div>
            <p className="eyebrow">nagenodtwo.com</p>
            <h1>Story of Your Life</h1>
          </div>
          <p className="intro">
            A private family journal and photo archive, made for the children to
            discover when the time is right.
          </p>
        </section>

        <section aria-labelledby="recent-posts">
          <div className="section-heading">
            <h2 id="recent-posts">Recent Posts</h2>
            <Link href="/posts">View timeline</Link>
          </div>

          {recentPosts.length > 0 ? (
            <div className="post-grid">
              {recentPosts.map((post) => (
                <article className="post-card" key={post.slug}>
                  <Link href={`/posts/${post.slug}`}>
                    {post.coverImage ? (
                      <img
                        className="post-card-image"
                        src={post.coverImage}
                        alt=""
                      />
                    ) : (
                      <div className="post-card-image" aria-hidden="true" />
                    )}
                    <div className="post-card-body">
                      <p className="post-date">{post.formattedDate}</p>
                      <h3>{post.title}</h3>
                      {post.excerpt ? <p>{post.excerpt}</p> : null}
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>
                No posts yet. Add the first family story through the admin area,
                or import WordPress content later using the migration notes.
              </p>
            </div>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
