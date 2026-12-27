/**
 * Renders published blog articles and their metadata from Supabase and R2.
 * Owns static paths and timed regeneration for refreshed article content.
 * Does not edit or publish article content.
 */

import Footer from "../../../components/Footer";
import Header from "../../../components/Header";
import getTimeAgo from "@/common/time/getTimeAgo";
import { FULL_HOSTNAME } from "@/common/constant";
import CTA from "@/components/public/CTA";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogAd from "./BlogAd";
import CoverImage from "./CoverImage";
import parseArticleContent from "./parseArticleContent";
import getPost from "./getPost";
import TableOfContents from "./TableOfContents";
import { getSupabaseServerClient } from "@/common/supabase/server";
import ArticleStructuredData from "@/components/public/ArticleStructuredData";

export const revalidate = 900;

export async function generateStaticParams() {
  const { client: supabase, error } = getSupabaseServerClient();
  if (error || !supabase) return [];

  const { data: posts } = await supabase
    .from("blogs")
    .select("slug")
    .eq("is_published", true);

  if (!posts) return [];

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}): Promise<Metadata> {
  const { slug } = await params;
  const { title, description, error } = await getPost(slug);
  if (error) {
    return {};
  }

  return {
    title,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      images: [`https://blogs.cipherwill.com/${slug}/index.webp`],
      url: `${FULL_HOSTNAME}/blog/${slug}`,
    },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const {
    id,
    title,
    description,
    created_time,
    last_edited_time,
    htmlContent,
    error,
  } = await getPost(slug);
  if (error) {
    console.error("error", error);
    notFound();
  }

  const { content: parsedContent, tocItems } = parseArticleContent(
    htmlContent || "",
  );

  const url = `https://www.cipherwill.com/blog/${slug}`;
  return (
    <div>
      <ArticleStructuredData
        type="BlogPosting" url={url} headline={title} description={description}
        image={`https://blogs.cipherwill.com/${slug}/index.webp`}
        datePublished={created_time && Number.isFinite(new Date(created_time).getTime()) ? new Date(created_time).toISOString() : undefined}
        dateModified={last_edited_time && Number.isFinite(new Date(last_edited_time).getTime()) ? new Date(last_edited_time).toISOString() : undefined}
      />
      <Header />
      <main>
      <div className="py-20">
        <div className="text-center max-w-4xl mx-auto p-2 my-8">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-semibold py-8 leading-normal sm:leading-normal md:leading-normal"
          >
            {title}
          </h1>
          <p className="max-w-3xl mx-auto text-lg font-medium">{description}</p>
          <div className="text-xs sm:text-sm text-gray-500 py-4">
            Created - {created_time ? getTimeAgo(created_time, true) : ""}
            {" | "}
            Updated -{" "}
            {last_edited_time ? getTimeAgo(last_edited_time, true) : ""}
          </div>
        </div>
        <CoverImage
          cover={`https://blogs.cipherwill.com/${slug}/index.webp`}
          title={title}
        />
        <div className="flex justify-center max-w-7xl mx-auto">
          <div className="max-w-4xl w-full p-4 xl:p-0 xl:pr-4  text-lg" suppressHydrationWarning>
            <TableOfContents items={tocItems} />
            <div
              className="blog-content"
              suppressHydrationWarning
            >
              {parsedContent}
            </div>
          </div>
          <div className="hidden xl:flex flex-col items-center w-87.5 my-10 ml-2">
            <div className="sticky top-20 bottom-0">
              <BlogAd />
            </div>
          </div>
        </div>
        <div className="p-4 xl:hidden">
          <BlogAd />
        </div>
      </div>
      </main>
      <CTA />
      <Footer />
    </div>
  );
}
