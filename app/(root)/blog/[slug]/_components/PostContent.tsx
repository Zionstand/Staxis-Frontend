"use client";

import Link from "next/link";
import { RenderDescription } from "@/components/text-editor/RenderDescription";
import { type Post } from "@/lib/blog-api";
import { formatDate } from "@/lib/utils";

/**
 * The article page. Follows the marketing design system (`.staxis-marketing`,
 * supplied by `app/(root)/layout.tsx`) and the `.post-*` classes in
 * `app/(root)/blog/blog.css`. The `.about-page` wrapper is what `/blog` uses
 * too — it's what resolves `.ab-hero` and `.lede`, so list and post read as one
 * section of the site.
 *
 * The body is TipTap JSON rendered by `RenderDescription` into `.rich-content`;
 * blog.css restyles that output inside `.post-body` rather than editing the
 * shared `styles/tiptap.css`, which the admin editor also depends on.
 */
export function PostContent({ post }: { post: Post }) {
  return (
    <main className="about-page">
      <section className="ab-hero">
        <div className="mk-container">
          <div className="post-hero">
            <span className="eyebrow">{post.category.toLowerCase()}</span>
            <h1 className="display-lg">{post.title}</h1>

            <div className="post-meta">
              <span>
                By {post.author.firstName} {post.author.lastName}
              </span>
              {post.publishedAt && (
                <>
                  <span className="sep">·</span>
                  <span>{formatDate(post.publishedAt)}</span>
                </>
              )}
            </div>

            {post.excerpt && <p className="body-lg lede">{post.excerpt}</p>}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="mk-container">
          {post.coverImage && (
            <div className="post-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt={post.title} />
            </div>
          )}

          <div className="post-body">
            <RenderDescription json={post.body} />

            {post.tags.length > 0 && (
              <div className="post-tags">
                {post.tags.map((tag) => (
                  <span key={tag} className="post-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="post-foot">
              <Link href="/blog" className="btn btn-ghost btn-sm">
                ← More articles
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
