import { toDateString } from "./date.js";

// data: the parsed front matter object (gray-matter's `data`) for a post file.
// Returns an array of error strings; empty means valid.
export function validatePostFrontMatter(data) {
  const errors = [];

  if (typeof data.title !== "string" || data.title.trim() === "") {
    errors.push("title is required");
  }
  if (typeof data.description !== "string" || data.description.trim() === "") {
    errors.push("description is required");
  }
  let date = null;
  try {
    date = toDateString(data.date);
  } catch {
    errors.push(`date is required and must be YYYY-MM-DD: got ${JSON.stringify(data.date)}`);
  }
  // updated: optional revision date (reports.updated_at). DB CHECK also rejects updated < date.
  if (data.updated != null) {
    try {
      const updated = toDateString(data.updated);
      if (date && updated < date) errors.push(`updated (${updated}) must not be before date (${date})`);
    } catch {
      errors.push(`updated must be YYYY-MM-DD: got ${JSON.stringify(data.updated)}`);
    }
  }
  if (data.tags !== undefined && !Array.isArray(data.tags)) {
    errors.push("tags must be an array");
  }

  return errors;
}
