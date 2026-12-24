import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Writes /feed.xml from the title, description, and "Published" line of each post.
export async function writeFeed(outDir: string, origin: string) {
  const blog = path.resolve(import.meta.dirname, "../blog");
  const files = (await readdir(blog)).filter((file) => file.endsWith(".md") && file !== "index.md");

  const posts = await Promise.all(
    files.map(async (file) => {
      const source = await readFile(path.join(blog, file), "utf8");
      const title = source.match(/^title: (.+)$/m)?.[1];
      const description = source.match(/^description: (.+)$/m)?.[1];
      const date = new Date(`${source.match(/^_Published: (.+)_$/m)?.[1]} UTC`);
      if (!title || !description || Number.isNaN(date.getTime())) {
        throw new Error(`docs/blog/${file} needs a title, a description, and a "_Published: <date>_" line`);
      }
      return { title, description, date, url: `${origin}/blog/${file.replace(/\.md$/, "")}` };
    }),
  );
  posts.sort((a, b) => b.date.getTime() - a.date.getTime());

  const items = posts.map(
    (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${post.url}</link>
      <guid>${post.url}</guid>
      <pubDate>${post.date.toUTCString()}</pubDate>
      <description>${escapeXml(post.description)}</description>
    </item>`,
  );

  await writeFile(
    path.join(outDir, "feed.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>HyprFlux Notes</title>
    <link>${origin}/blog/</link>
    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Release notes and dated stories from the HyprFlux project.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>
`,
  );
}
