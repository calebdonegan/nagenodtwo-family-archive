const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();
const mediaUrlsPath = path.join(root, "migration", "media-urls.txt");
const mapPath = path.join(root, "migration", "media-map.json");
const postsDir = path.join(root, "content", "posts");
const uploadsDir = path.join(root, "public", "uploads", "wordpress");

function localPathForUrl(url) {
  const parsed = new URL(url);
  const uploadsMatch = parsed.pathname.match(/\/wp-content\/uploads\/(.+)$/);
  const relativePath = uploadsMatch ? uploadsMatch[1] : path.basename(parsed.pathname);

  return relativePath
    .split("/")
    .map((part) => part.replace(/[^a-zA-Z0-9._-]/g, "-"))
    .join("/");
}

async function download(url, destination) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const arrayBuffer = await response.arrayBuffer();
  fs.writeFileSync(destination, Buffer.from(arrayBuffer));
}

function replaceInPosts(mapping) {
  const files = fs
    .readdirSync(postsDir)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));

  for (const file of files) {
    const postPath = path.join(postsDir, file);
    let content = fs.readFileSync(postPath, "utf8");

    for (const [remoteUrl, localUrl] of Object.entries(mapping)) {
      content = content.split(remoteUrl).join(localUrl);
    }

    fs.writeFileSync(postPath, content, "utf8");
  }
}

async function main() {
  if (!fs.existsSync(mediaUrlsPath)) {
    throw new Error("Run npm run migrate:wordpress before downloading media.");
  }

  const urls = fs
    .readFileSync(mediaUrlsPath, "utf8")
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean);
  const mapping = {};
  const failures = [];

  fs.mkdirSync(uploadsDir, { recursive: true });

  for (let index = 0; index < urls.length; index += 1) {
    const url = urls[index];
    const relativePath = localPathForUrl(url);
    const destination = path.join(uploadsDir, relativePath);
    const publicUrl = `/uploads/wordpress/${relativePath}`;

    if (fs.existsSync(destination)) {
      mapping[url] = publicUrl;
      continue;
    }

    try {
      await download(url, destination);
      mapping[url] = publicUrl;
      console.log(`[${index + 1}/${urls.length}] downloaded ${url}`);
    } catch (error) {
      failures.push({ url, error: error.message });
      console.warn(`[${index + 1}/${urls.length}] failed ${url}: ${error.message}`);
    }
  }

  replaceInPosts(mapping);

  fs.writeFileSync(
    mapPath,
    `${JSON.stringify({ generatedAt: new Date().toISOString(), mapping, failures }, null, 2)}\n`,
    "utf8",
  );

  console.log(`Downloaded ${urls.length - failures.length} of ${urls.length} media files`);
  console.log(`Wrote ${path.relative(root, mapPath)}`);

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main();
