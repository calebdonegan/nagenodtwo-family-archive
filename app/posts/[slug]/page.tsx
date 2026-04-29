import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <SiteShell>
      <article className="post-page">
        <header className="post-header">
          <p className="post-date">{post.formattedDate}</p>
          <h1>{post.title}</h1>
        </header>

        {!post.isMigrated && post.images.length > 0 ? (
          <div className="gallery" aria-label="Post photos">
            {post.images.map((image) => (
              <img src={image} alt="" key={image} />
            ))}
          </div>
        ) : null}

        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </SiteShell>
  );
}
