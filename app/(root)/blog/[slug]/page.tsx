import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PostContent } from "./_components/PostContent";
import type { Post } from "@/lib/blog-api";

const BASE_URL = "https://staxis.zionstand.com";

async function fetchPost(slug: string): Promise<Post | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/blog/${slug}`,
      { next: { revalidate: 600, tags: ["blog", `post-${slug}`] }, signal: AbortSignal.timeout(10_000) },
    );
    if (!res.ok) return null;
    return res.json() as Promise<Post>;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  const title = post.title;
  const description = post.excerpt ?? undefined;
  const ogImageUrl =
    post.coverImage ?? `${BASE_URL}/assets/images/og-image.png`;
  const images = [
    {
      url: ogImageUrl,
      secureUrl: ogImageUrl,
      width: 1200,
      height: 630,
      alt: post.title,
      type: "image/jpeg",
    },
  ];

  return {
    title,
    description,
    keywords: post.tags.length ? post.tags : undefined,
    authors: [{ name: `${post.author.firstName} ${post.author.lastName}` }],
    alternates: {
      canonical: `${BASE_URL}/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      url: `${BASE_URL}/blog/${post.slug}`,
      title,
      description,
      images,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      authors: [`${post.author.firstName} ${post.author.lastName}`],
      siteName: "Staxis by Zionstand Digital Technologies",
      locale: "en_NG",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchPost(slug);

  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.coverImage ?? `${BASE_URL}/assets/images/og-image.png`,
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: `${post.author.firstName} ${post.author.lastName}`,
    },
    publisher: {
      "@type": "Organization",
      name: "Zionstand Digital Technologies",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/assets/images/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${BASE_URL}/blog/${post.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <PostContent post={post} />
    </>
  );
}
