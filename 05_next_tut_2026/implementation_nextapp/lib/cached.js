import { cacheLife, cacheTag, unstable_cache } from "next/cache";
import { getPosts } from "@/lib/posts";

// "use cache" caches the return value of an async function.
// cacheLife sets how long; cacheTag labels it so updateTag/revalidateTag can refresh it.
export async function getCachedPosts() {
  "use cache";
  cacheLife("max");
  cacheTag("posts");
  return getPosts();
}

// Time-based example: the stamp is generated once and reused for ~30 seconds.
export async function getStamp() {
  "use cache";
  cacheLife({ stale: 10, revalidate: 30, expire: 600 });
  return new Date().toISOString();
}

// unstable_cache: wraps a function (like a Prisma query) with caching.
// Useful for DB queries that don't use "use cache" syntax.
// In production, check the Next.js docs for the latest API (this may change).
export const getCachedPostsWithMemo = unstable_cache(
  async () => {
    console.log("getCachedPostsWithMemo: computing...");
    return getPosts();
  },
  ["posts-memo"], // cache key
  { tags: ["posts-memo"], revalidate: 60 } // tag + time
);

// Request memoization demo: a function called twice in the same render should only execute once.
// Wrapped in "use cache" to allow dynamic values at request time.
export async function getDemoTimestamp() {
  "use cache";
  cacheLife({ revalidate: 0 }); // recalculate every request (no caching)
  const ts = new Date().toISOString();
  console.log("getDemoTimestamp: computing at", ts);
  return ts;
}
