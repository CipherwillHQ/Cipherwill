import { unstable_cache } from "next/cache";
import { getSupabaseServerClient } from "@/common/supabase/server";

const getBlogPostsCached = unstable_cache(
  async (cursor?: string) => {
    const { client: supabase, error: supabaseClientError } =
      getSupabaseServerClient();
    if (supabaseClientError || !supabase)
      throw new Error(
        typeof supabaseClientError === "string"
          ? supabaseClientError
          : "Blog listing unavailable",
      );

    let query = supabase
      .from("blogs")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(21);

    if (cursor) {
      query = query.lt("created_at", cursor);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    const response = data ?? [];
    const pages = response.slice(0, 20);
    const has_more = response.length > 20;
    const next_cursor = has_more ? pages[pages.length - 1].created_at : null;

    return {
      pages,
      has_more,
      next_cursor,
    };
  },
  ["blog-posts"],
  { revalidate: 900 },
);

async function getBlogPosts({ cursor }: { cursor?: string }) {
  try {
    return await getBlogPostsCached(cursor);
  } catch (error) {
    // Thrown errors are not stored by the cache, so the next request retries.
    return {
      error:
        error instanceof Error ? error.message : "Blog listing unavailable",
      pages: [],
      has_more: false,
      next_cursor: null,
    };
  }
}
export default getBlogPosts;
