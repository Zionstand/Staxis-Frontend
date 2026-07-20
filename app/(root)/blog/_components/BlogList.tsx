"use client";

import React, { useEffect, useState, useCallback, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IconLoader2,
  IconSearch,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getPublishedPosts,
  POST_CATEGORIES,
  type PostSummary,
  type PostCategory,
} from "@/lib/blog-api";
import { formatDate } from "@/lib/utils";
import { DEFAULT_IMAGE } from "@/constants";
import { PageHeader } from "@/components/PageHeader";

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
        router.replace(`/blog${params.size ? `?${params}` : ""}`, {
          scroll: false,
        });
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

  // Debounce search/category filter changes — reset to page 1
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
      <PageHeader
        title="Blogs"
        description="News, updates, and resources from the Staxis team."
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row mt-4 gap-3">
        <div className="relative flex-1">
          <IconSearch
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search articles…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={category === "" ? "default" : "outline"}
            onClick={() => setCategory("")}
          >
            All
          </Button>
          {POST_CATEGORIES.map((c) => (
            <Button
              key={c.value}
              size="sm"
              variant={category === c.value ? "default" : "outline"}
              onClick={() => setCategory(c.value)}
            >
              {c.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <IconLoader2 size={32} className="animate-spin opacity-20" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-32 text-muted-foreground">
          No articles found.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-xl border overflow-hidden hover:border-primary/50 transition-colors"
              >
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage || DEFAULT_IMAGE}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex flex-col flex-1 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs capitalize">
                      {post.category.toLowerCase()}
                    </Badge>
                    {post.publishedAt && (
                      <span className="text-xs text-muted-foreground">
                        {formatDate(post.publishedAt)}
                      </span>
                    )}
                  </div>

                  <h2 className="font-semibold hover:underline text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                      {post.excerpt}
                    </p>
                  )}

                  <p className="text-xs text-muted-foreground pt-1">
                    By {post.author.firstName} {post.author.lastName}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => goToPage(Math.max(1, page - 1))}
                disabled={page === 1 || isLoading}
              >
                <IconChevronLeft size={16} />
              </Button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={p === page ? "default" : "outline"}
                  onClick={() => goToPage(p)}
                  disabled={isLoading}
                  className="w-9"
                >
                  {p}
                </Button>
              ))}

              <Button
                variant="outline"
                size="icon"
                onClick={() => goToPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages || isLoading}
              >
                <IconChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
