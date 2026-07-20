"use client";

import React, { useEffect, useState, useCallback, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getPublishedPosts,
  POST_CATEGORIES,
  type PostSummary,
  type PostCategory,
} from "@/lib/blog-api";
import { formatDate } from "@/lib/utils";
import { DEFAULT_IMAGE } from "@/constants";
import { Loader } from "@/components/Loader";

const LIMIT = 9;

interface Props {
  initialPosts: PostSummary[];
  initialTotal: number;
  initialPage: number;
  initialSearch: string;
  initialCategory: PostCategory | "";
}

export default function BlogList({
  initialPosts,
  initialTotal,
  initialPage,
  initialSearch,
  initialCategory,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [posts, setPosts] = useState(initialPosts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<PostCategory | "">(initialCategory);
  const [loading, setLoading] = useState(false);

  const updateUrl = useCallback(
    (nextPage: number, nextSearch: string, nextCategory: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextPage > 1) params.set("page", String(nextPage));
      else params.delete("page");
      if (nextSearch) params.set("search", nextSearch);
      else params.delete("search");
      if (nextCategory) params.set("category", nextCategory);
      else params.delete("category");
      startTransition(() => {
        router.replace(`/blog${params.size ? `?${params}` : ""}`, { scroll: false });
      });
    },
    [router, searchParams],
  );

  const fetchPosts = useCallback(
    async (nextPage: number, nextSearch: string, nextCategory: string) => {
      setLoading(true);
      try {
        const res = await getPublishedPosts({
          page: nextPage,
          limit: LIMIT,
          search: nextSearch || undefined,
          category: nextCategory || undefined,
        });
        setPosts(res.data);
        setTotal(res.total);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Debounce search/category changes — reset to page 1
  useEffect(() => {
    setPage(1);
    const t = setTimeout(() => {
      fetchPosts(1, search, category);
      updateUrl(1, search, category);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category]);

  const goToPage = (next: number) => {
    setPage(next);
    fetchPosts(next, search, category);
    updateUrl(next, search, category);
  };

  const totalPages = Math.ceil(total / LIMIT);
  const isLoading = loading || isPending;

  return (
    <>
      {/* Filters */}
      <div className="blog-filters">
        <input
          className="blog-search"
          placeholder="Search articles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="blog-chips">
        <button
          type="button"
          className={`blog-chip${category === "" ? " active" : ""}`}
          onClick={() => setCategory("")}
        >
          All
        </button>
        {POST_CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`blog-chip${category === c.value ? " active" : ""}`}
            onClick={() => setCategory(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "96px 0" }}>
          <Loader text="Loading articles..." />
        </div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "96px 0" }}>
          <p className="body-lg">No articles found.</p>
          <p style={{ fontSize: 13.5, color: "var(--text-mute-dark)", marginTop: 6 }}>
            Try a different search or category.
          </p>
        </div>
      ) : (
        <>
          <div className="blog-grid">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="blog-card" prefetch={false}>
                <div className="blog-card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.coverImage || DEFAULT_IMAGE} alt={post.title} />
                </div>
                <div className="blog-card-body">
                  <div className="blog-card-meta">
                    <span>{post.category?.toLowerCase()}</span>
                    {post.publishedAt && (
                      <>
                        <span className="date">·</span>
                        <span className="date">{formatDate(post.publishedAt)}</span>
                      </>
                    )}
                  </div>
                  <h3>{post.title}</h3>
                  {post.excerpt && <p>{post.excerpt}</p>}
                  <span className="go">
                    By {post.author.firstName} {post.author.lastName} →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="blog-pager">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => goToPage(Math.max(1, page - 1))}
                disabled={page === 1 || isLoading}
              >
                ← Previous
              </button>
              <span className="count">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => goToPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages || isLoading}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
