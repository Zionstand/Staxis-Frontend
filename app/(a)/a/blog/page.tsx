"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { Loader } from "@/components/Loader";
import {
  getAdminPosts,
  deletePost,
  publishPost,
  unpublishPost,
  type Post,
  type PostStatus,
} from "@/lib/blog-api";

const STATUS_BUTTONS: { label: string; value: PostStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Drafts", value: "DRAFT" },
];

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "">("");
  const [actionId, setActionId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminPosts({
        search: search || undefined,
        status: statusFilter || undefined,
        limit: 50,
      });
      setPosts(res.data);
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handlePublish = async (post: Post) => {
    setActionId(post.id);
    try {
      const updated = await (post.status === "PUBLISHED"
        ? unpublishPost(post.id)
        : publishPost(post.id));
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success(post.status === "PUBLISHED" ? "Post unpublished" : "Post published");
    } catch {
      toast.error("Action failed");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setActionId(id);
    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Post deleted");
    } catch {
      toast.error("Failed to delete post");
    } finally {
      setActionId(null);
    }
  };

  const published = posts.filter((p) => p.status === "PUBLISHED").length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blog</h1>
          <p className="page-sub">Manage articles and blog posts</p>
        </div>
        <Link href="/a/blog/new" className="btn btn-primary">
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          New post
        </Link>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total Posts</span></div>
          <div className="metric-value">{posts.length}</div>
          <div className="metric-foot">In this view</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Published</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{published}</div>
          <div className="metric-foot">Live on the site</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Drafts</span></div>
          <div className="metric-value">{posts.length - published}</div>
          <div className="metric-foot">Not yet live</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Filter</span></div>
          <div className="metric-value" style={{ fontSize: 20 }}>
            {STATUS_BUTTONS.find((b) => b.value === statusFilter)?.label}
          </div>
          <div className="metric-foot">Current status filter</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>All posts</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Search and manage every article
            </div>
          </div>
          <div className="filters" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              className="form-input"
              style={{ width: 200 }}
              placeholder="Search posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PostStatus | "")}
            >
              {STATUS_BUTTONS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading posts..." />
          </div>
        ) : posts.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No posts found.</div>
            <div className="empty-sub">Try a different search, or create your first post.</div>
            <Link href="/a/blog/new" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              New post
            </Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th><th>Category</th><th>Status</th><th>Author</th><th>Published</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <Link href={`/a/blog/${post.id}`} className="td-primary" style={{ display: "block" }}>
                      {post.title}
                    </Link>
                  </td>
                  <td><span className="tag tag-neutral">{post.category?.toLowerCase()}</span></td>
                  <td>
                    <span className={`tag ${post.status === "PUBLISHED" ? "tag-success" : "tag-neutral"}`}>
                      {post.status === "PUBLISHED" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>{post.author?.firstName} {post.author?.lastName}</td>
                  <td className="td-mono">{post.publishedAt ? formatDate(post.publishedAt) : "—"}</td>
                  <td className="td-actions">
                    <Link href={`/a/blog/${post.id}`} className="btn btn-ghost btn-sm">Edit</Link>
                    <button
                      className="btn btn-ghost btn-sm"
                      type="button"
                      disabled={actionId === post.id}
                      onClick={() => handlePublish(post)}
                    >
                      {actionId === post.id ? "…" : post.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      type="button"
                      style={{ color: "var(--signal)" }}
                      disabled={actionId === post.id}
                      onClick={() => handleDelete(post.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
