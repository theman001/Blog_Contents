import matter from "gray-matter";

const text = v => (typeof v === "string" && v.trim().length > 0 ? v.trim() : null);

// raw: contents of a _category.md file. Returns { name, description }; each is
// null when missing (the folder name is used as the name fallback).
export function parseCategoryMeta(raw) {
  const { data } = matter(raw);
  return { name: text(data.name), description: text(data.description) };
}

// folderParts: directory segments for one post, e.g. ["tech","security","reversing"].
// metaByPath: Map of category slug ("tech/security") -> { name, description }, built
// from every _category.md found while walking contents/.
// Returns the ordered chain of categories (root first) that must exist for this post.
export function buildCategoryChain(folderParts, metaByPath) {
  const chain = [];
  let slug = "";
  for (let i = 0; i < folderParts.length; i++) {
    slug = slug ? `${slug}/${folderParts[i]}` : folderParts[i];
    const meta = metaByPath.get(slug);
    chain.push({
      slug,
      name: meta?.name ?? folderParts[i],
      description: meta?.description ?? null,
      depth: i + 1
    });
  }
  return chain;
}

// Every sub-category (depth >= 2) is its own page on the site, and its description
// becomes that page's <meta name="description">. Sections (depth 1) use the web
// app's own copy. Returns one error per sub-category without a description.
export function missingCategoryDescriptions(categories) {
  return categories
    .filter(c => c.depth >= 2 && !c.description)
    .map(c => `contents/${c.slug}/_category.md: description is required for a sub-category (its page's meta description)`);
}
