import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const POSTS_DIRECTORY = path.join(process.cwd(), "content", "posts");

type PostFrontmatter = {
  title?: string;
  date?: Date | string;
  excerpt?: string;
  images?: Array<string | { image?: string }>;
  wordpress_id?: number | string;
};

export type Post = {
  slug: string;
  title: string;
  date: string;
  formattedDate: string;
  excerpt: string;
  images: string[];
  coverImage: string;
  content: string;
  isMigrated: boolean;
};

async function getPostFiles() {
  try {
    const files = await fs.readdir(POSTS_DIRECTORY);
    return files.filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));
  } catch {
    return [];
  }
}

function normalizeImagePath(image: string) {
  if (!image) {
    return "";
  }

  if (image.startsWith("http") || image.startsWith("/")) {
    return image;
  }

  return `/${image}`;
}

function normalizeDate(date: Date | string | undefined) {
  if (date instanceof Date) {
    return date.toISOString().slice(0, 10);
  }

  return date || "";
}

function formatDate(date: string) {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Undated";
  }

  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
}

async function readPost(file: string): Promise<Post> {
  const slug = file.replace(/\.(md|mdx)$/, "");
  const raw = await fs.readFile(path.join(POSTS_DIRECTORY, file), "utf8");
  const { content, data } = matter(raw);
  const frontmatter = data as PostFrontmatter;
  const date = normalizeDate(frontmatter.date);
  const images = Array.isArray(frontmatter.images)
    ? frontmatter.images
        .map((image) => (typeof image === "string" ? image : image.image || ""))
        .map(normalizeImagePath)
        .filter(Boolean)
    : [];

  return {
    slug,
    title: frontmatter.title || slug,
    date: date || "1970-01-01",
    formattedDate: formatDate(date),
    excerpt: frontmatter.excerpt || "",
    images,
    coverImage: images[0] || "",
    content,
    isMigrated: Boolean(frontmatter.wordpress_id),
  };
}

export async function getAllPosts() {
  const files = await getPostFiles();
  const posts = await Promise.all(files.map(readPost));

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPostBySlug(slug: string) {
  const files = await getPostFiles();
  const file = files.find((postFile) => postFile.replace(/\.(md|mdx)$/, "") === slug);

  if (!file) {
    return null;
  }

  return readPost(file);
}
