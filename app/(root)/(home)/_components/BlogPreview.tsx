"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconLoader2 } from "@tabler/icons-react";
import { getPublishedPosts, type PostSummary } from "@/lib/blog-api";
import { formatDate } from "@/lib/utils";
import { DEFAULT_IMAGE } from "@/constants";

export const BlogPreview = () => {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedPosts({ page: 1, limit: 3 })
      .then((res) => setPosts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Don't render the section if there are no posts
  if (!loading && posts.length === 0) return null;

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <Badge
              variant="outline"
              className="text-primary border-primary/20 mb-4 px-4 py-1 bg-primary/5"
            >
              FROM THE BLOG
            </Badge>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">
              News &amp; <span className="text-primary">Resources</span>
            </h2>
            <p className="text-slate-500 mt-2 max-w-md">
              Stay up to date with the latest updates, guides, and insights from
              the Care+ team.
            </p>
          </div>
          <Button asChild variant="outline" className="hidden sm:flex shrink-0">
            <Link href="/blog">
              View all posts <ArrowRight size={15} className="ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <IconLoader2 size={28} className="animate-spin opacity-20" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-2xl border border-slate-100 overflow-hidden hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                {/* Cover */}
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage || DEFAULT_IMAGE}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Body */}
                <div className="flex flex-col flex-1 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="text-xs capitalize border-primary/20 text-primary bg-primary/5"
                    >
                      {post.category.toLowerCase()}
                    </Badge>
                    {post.publishedAt && (
                      <span className="text-xs text-slate-400">
                        {formatDate(post.publishedAt)}
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-slate-900 text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  {post.excerpt && (
                    <p className="text-sm text-slate-500 line-clamp-2 flex-1">
                      {post.excerpt}
                    </p>
                  )}

                  <p className="text-xs text-slate-400 pt-1">
                    By {post.author.firstName} {post.author.lastName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Mobile view-all button */}
        <div className="mt-8 flex justify-center sm:hidden">
          <Button asChild variant="outline">
            <Link href="/blog">
              View all posts <ArrowRight size={15} className="ml-1.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
