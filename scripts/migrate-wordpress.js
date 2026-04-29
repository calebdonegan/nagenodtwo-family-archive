const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");

const DEFAULT_XML = path.join("migration", "wordpress-export.xml");
const inputPath = process.argv[2] || DEFAULT_XML;
const root = process.cwd();
const postsDir = path.join(root, "content", "posts");
const migrationDir = path.join(root, "migration");
const reportPath = path.join(migrationDir, "migration-report.json");
const mediaReportPath = path.join(migrationDir, "media-urls.txt");

const namespaces = {
  content: "http://purl.org/rss/1.0/modules/content/",
  excerpt: "http://wordpress.org/export/1.2/excerpt/",
  wp: "http://wordpress.org/export/1.2/",
  dc: "http://purl.org/dc/elements/1.1/",
};

function decodeEntities(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8212;/g, "-")
    .replace(/&#8230;/g, "...");
}

function getTag(xml, tagName) {
  const escaped = tagName.replace(":", "\\:");
  const match = xml.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`));
  if (!match) {
    return "";
  }

  return decodeEntities(match[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim());
}

function getCategories(xml) {
  const categories = [];
  const regex = /<category[^>]+domain="category"[^>]*>([\s\S]*?)<\/category>/g;
  let match;

  while ((match = regex.exec(xml))) {
    const value = decodeEntities(
      match[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim(),
    );
    if (value) {
      categories.push(value);
    }
  }

  return categories;
}

function getPostMeta(xml) {
  const meta = {};
  const regex = /<wp:postmeta>[\s\S]*?<wp:meta_key><!\[CDATA\[(.*?)\]\]><\/wp:meta_key>[\s\S]*?<wp:meta_value>([\s\S]*?)<\/wp:meta_value>[\s\S]*?<\/wp:postmeta>/g;
  let match;

  while ((match = regex.exec(xml))) {
    meta[match[1]] = decodeEntities(
      match[2].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim(),
    );
  }

  return meta;
}

function slugify(value) {
  return decodeEntities(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function uniqueFilename(baseName, used) {
  let filename = baseName;
  let counter = 2;

  while (used.has(filename)) {
    const ext = path.extname(baseName);
    const stem = baseName.slice(0, -ext.length);
    filename = `${stem}-${counter}${ext}`;
    counter += 1;
  }

  used.add(filename);
  return filename;
}

function stripWordPressBlocks(html) {
  return html
    .replace(/<!--\s*wp:[\s\S]*?-->/g, "")
    .replace(/<!--\s*\/wp:[\s\S]*?-->/g, "");
}

function normalizeWordPressContent(html) {
  return stripWordPressBlocks(decodeEntities(html))
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/<figure[^>]*class="[^"]*wp-block-image[^"]*"[^>]*>\s*/g, "")
    .replace(/<\/figure>/g, "")
    .replace(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g, "\n\n_$1_\n\n")
    .replace(/<p>\s*(<img[\s\S]*?>)\s*<\/p>/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractImageUrls(html) {
  const urls = new Set();
  const srcRegex = /<img[^>]+src=["']([^"']+)["']/g;
  const hrefRegex = /<a[^>]+href=["']([^"']+\.(?:jpe?g|png|gif|webp|avif))["'][^>]*>/gi;
  let match;

  while ((match = srcRegex.exec(html))) {
    urls.add(decodeEntities(match[1]));
  }

  while ((match = hrefRegex.exec(html))) {
    urls.add(decodeEntities(match[1]));
  }

  return [...urls];
}

function extractMediaUrls(html) {
  const urls = new Set(extractImageUrls(html));
  const mediaRegex = /<(?:video|source)[^>]+src=["']([^"']+\.(?:mov|mp4|m4v|webm))["'][^>]*>/gi;
  let match;

  while ((match = mediaRegex.exec(html))) {
    urls.add(decodeEntities(match[1]));
  }

  return [...urls];
}

function toExcerpt(excerpt, content) {
  const plain = decodeEntities(excerpt || content)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plain.slice(0, 180);
}

function buildMarkdown(post) {
  const frontmatter = {
    title: post.title,
    date: post.date,
    excerpt: post.excerpt,
    images: post.images,
    categories: post.categories,
    wordpress_id: post.id,
    wordpress_url: post.link,
  };

  return matter.stringify(`${post.content}\n`, frontmatter);
}

function main() {
  const absoluteInputPath = path.isAbsolute(inputPath)
    ? inputPath
    : path.join(root, inputPath);

  if (!fs.existsSync(absoluteInputPath)) {
    throw new Error(`WordPress export not found: ${absoluteInputPath}`);
  }

  fs.mkdirSync(postsDir, { recursive: true });
  fs.mkdirSync(migrationDir, { recursive: true });

  const xml = fs.readFileSync(absoluteInputPath, "utf8");
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  const usedFilenames = new Set();
  const posts = [];
  const mediaUrls = new Set();
  let match;

  while ((match = itemRegex.exec(xml))) {
    const item = match[1];
    const postType = getTag(item, "wp:post_type");
    const status = getTag(item, "wp:status");

    const creator = getTag(item, "dc:creator");

    if (
      postType !== "post" ||
      !["publish", "draft"].includes(status) ||
      creator !== "calebdonegan"
    ) {
      continue;
    }

    const title = getTag(item, "title") || "Untitled";
    const date = (getTag(item, "wp:post_date") || getTag(item, "pubDate")).slice(0, 10);
    const slug = getTag(item, "wp:post_name") || slugify(title);
    const id = getTag(item, "wp:post_id");
    const link = getTag(item, "link");
    const rawContent = getTag(item, "content:encoded");
    const content = normalizeWordPressContent(rawContent);
    const images = extractImageUrls(rawContent);
    const media = extractMediaUrls(rawContent);
    const categories = getCategories(item);
    const excerpt = toExcerpt(getTag(item, "excerpt:encoded"), content);
    const meta = getPostMeta(item);
    const filename = uniqueFilename(`${date}-${slugify(slug || title)}.mdx`, usedFilenames);

    media.forEach((url) => mediaUrls.add(url));

    posts.push({
      id,
      title,
      date,
      slug,
      filename,
      link,
      categories,
      status,
      creator,
      excerpt,
      images,
      meta,
      content,
    });
  }

  posts.sort((a, b) => a.date.localeCompare(b.date));

  for (const post of posts) {
    fs.writeFileSync(path.join(postsDir, post.filename), buildMarkdown(post), "utf8");
  }

  const report = {
    source: absoluteInputPath,
    generatedAt: new Date().toISOString(),
    postCount: posts.length,
    mediaUrlCount: mediaUrls.size,
    posts: posts.map((post) => ({
      id: post.id,
      title: post.title,
      date: post.date,
      filename: post.filename,
      imageCount: post.images.length,
      categories: post.categories,
      status: post.status,
      creator: post.creator,
      wordpress_url: post.link,
    })),
  };

  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  fs.writeFileSync(mediaReportPath, `${[...mediaUrls].sort().join("\n")}\n`, "utf8");

  console.log(`Migrated ${posts.length} posts to ${path.relative(root, postsDir)}`);
  console.log(`Found ${mediaUrls.size} media URLs`);
  console.log(`Wrote ${path.relative(root, reportPath)}`);
  console.log(`Wrote ${path.relative(root, mediaReportPath)}`);
}

main();
