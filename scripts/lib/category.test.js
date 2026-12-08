import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCategoryMeta, buildCategoryChain, missingCategoryDescriptions } from "./category.js";

test("parseCategoryMeta reads name and description", () => {
  const raw = '---\nname: "보안"\ndescription: "보안 취약점과 분석 기법을 설명하는 글."\n---\n';
  assert.deepEqual(parseCategoryMeta(raw), { name: "보안", description: "보안 취약점과 분석 기법을 설명하는 글." });
});

test("parseCategoryMeta returns nulls when fields are missing or blank", () => {
  assert.deepEqual(parseCategoryMeta("---\n---\n"), { name: null, description: null });
  assert.deepEqual(parseCategoryMeta(""), { name: null, description: null });
  assert.deepEqual(parseCategoryMeta('---\nname: "AI"\ndescription: "  "\n---\n'), { name: "AI", description: null });
});

test("buildCategoryChain falls back to the folder name when no meta exists", () => {
  const chain = buildCategoryChain(["tech", "security", "reversing"], new Map());
  assert.deepEqual(chain, [
    { slug: "tech", name: "tech", description: null, depth: 1 },
    { slug: "tech/security", name: "security", description: null, depth: 2 },
    { slug: "tech/security/reversing", name: "reversing", description: null, depth: 3 }
  ]);
});

test("buildCategoryChain uses _category.md names and descriptions when present", () => {
  const meta = new Map([
    ["tech", { name: "기술", description: null }],
    ["tech/security", { name: "보안", description: "보안 설명" }],
    ["tech/security/reversing", { name: "리버싱", description: "리버싱 설명" }]
  ]);
  const chain = buildCategoryChain(["tech", "security", "reversing"], meta);
  assert.deepEqual(chain, [
    { slug: "tech", name: "기술", description: null, depth: 1 },
    { slug: "tech/security", name: "보안", description: "보안 설명", depth: 2 },
    { slug: "tech/security/reversing", name: "리버싱", description: "리버싱 설명", depth: 3 }
  ]);
});

test("missingCategoryDescriptions flags sub-categories only", () => {
  const chain = buildCategoryChain(["tech", "security", "reversing"], new Map([["tech/security", { name: "보안", description: "보안 설명" }]]));
  assert.deepEqual(missingCategoryDescriptions(chain), [
    "contents/tech/security/reversing/_category.md: description is required for a sub-category (its page's meta description)"
  ]);
  assert.deepEqual(missingCategoryDescriptions(chain.slice(0, 2)), []); // a section without description is fine
});
