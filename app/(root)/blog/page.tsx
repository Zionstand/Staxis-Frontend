import { type Metadata } from "next";
import { getPublishedPosts, type PostCategory } from "@/lib/blog-api";
import BlogList from "./_components/BlogList";

const BASE_URL = "https://staxis.zionstand.com";
const LIMIT = 9;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "News, updates, and expert resources from the Staxis team at Zionstand Digital Technologies.",
  alternates: {
    canonical: `${BASE_URL}/blog`,
  },
  openGraph: {
    title: "Blog | Staxis by Zionstand Digital Technologies",
    description:
      "News, updates, and expert resources from the Staxis team at Zionstand Digital Technologies.",
    url: `${BASE_URL}/blog`,
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Staxis by Zionstand Digital Technologies",
    description:
      "News, updates, and expert resources from the Staxis team at Zionstand Digital Technologies.",
    images: ["/assets/images/og-image.png"],
  },
};

interface PageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    category?: string;
  }>;
}

export default async function BlogPage({ searchParams }: PageProps) {
  const { page: pageStr, search, category } = await searchParams;

  const page = Math.max(1, Number(pageStr) || 1);
  const searchQuery = search || "";
  const categoryQuery = (category || "") as PostCategory | "";

  const { data: posts, total } = await getPublishedPosts({
    page,
    limit: LIMIT,
    search: searchQuery || undefined,
    category: categoryQuery || undefined,
  });

  return (
    <main className="about-page">
      <section className="ab-hero">
        <div className="mk-container">
          <span className="eyebrow">The Vibe Report</span>
          <h1 className="display-lg">
            News, updates <br />
            <span className="italic-hl accent">and hard-won lessons.</span>
          </h1>
          <p className="body-lg lede">
            What we&apos;re seeing across Nigerian infrastructure — written by the
            engineers who keep it running.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <BlogList
        initialPosts={posts}
        initialTotal={total}
        initialPage={page}
            initialSearch={searchQuery}
            initialCategory={categoryQuery}
          />
        </div>
      </section>
    </main>
  );
}
