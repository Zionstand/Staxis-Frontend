"use client";

import React, { useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/text-editor/Editor";
import { RenderDescription } from "@/components/text-editor/RenderDescription";
import { CoverImageField } from "../_components/CoverImageField";
import {
  createPost,
  publishPost,
  POST_CATEGORIES,
  type PostCategory,
} from "@/lib/blog-api";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  excerpt: z.string().optional(),
  body: z.string().min(10, "Content is required"),
  category: z.enum(["NEWS", "BLOG", "LIFESTYLE", "GUIDES", "EVENTS", "OTHER"]),
  tags: z.string().optional(),
  coverImage: z.string().optional().nullable(),
});
type FormValues = z.infer<typeof schema>;

export default function NewPostPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const {
    register, handleSubmit, control, watch, formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", excerpt: "", body: "", category: "OTHER", tags: "", coverImage: null },
  });

  const watched = watch();

  const buildPayload = (values: FormValues) => ({
    title: values.title,
    body: values.body,
    excerpt: values.excerpt || undefined,
    coverImage: values.coverImage ?? null,
    category: values.category as PostCategory,
    tags: values.tags ? values.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
  });

  const handleSaveDraft = async (values: FormValues) => {
    setSaving(true);
    try {
      const post = await createPost(buildPayload(values));
      toast.success("Post saved as draft");
      router.push(`/a/blog/${post.id}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (values: FormValues) => {
    setPublishing(true);
    try {
      const post = await createPost(buildPayload(values));
      await publishPost(post.id);
      toast.success("Post published!");
      router.push("/a/blog");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to publish post");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <form>
      <div className="page-header">
        <div>
          <NextLink href="/a/blog" className="card-link" style={{ fontSize: 13 }}>← Back to blog</NextLink>
          <h1 className="page-title" style={{ marginTop: 6 }}>New post</h1>
          <p className="page-sub">Write, preview, then save as draft or publish</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-ghost" onClick={() => setPreviewOpen(true)}>Preview</button>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={handleSubmit(handleSaveDraft)}>
            {saving ? "Saving…" : "Save draft"}
          </button>
          <button type="button" className="btn btn-primary" disabled={publishing} onClick={handleSubmit(handlePublish)}>
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Editor */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="form-group">
              <label className="form-label">Title <span className="req">*</span></label>
              <input className="form-input" {...register("title")} placeholder="A clear, specific headline" />
              {errors.title && <p className="form-error">{errors.title.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Excerpt</label>
              <textarea className="form-textarea" {...register("excerpt")} placeholder="A one or two sentence summary shown in listings" />
            </div>
          </div>

          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Content</div>
                <div className="card-sub">The body of the article</div>
              </div>
            </div>
            <Controller
              control={control}
              name="body"
              render={({ field }) => <RichTextEditor field={field} />}
            />
            {errors.body && <p className="form-error">{errors.body.message}</p>}
          </div>
        </div>

        {/* Meta */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="card-header">
              <div className="card-title">Cover image</div>
            </div>
            <Controller
              control={control}
              name="coverImage"
              render={({ field }) => <CoverImageField value={field.value} onChange={field.onChange} />}
            />
          </div>

          <div className="card card-lg">
            <div className="card-header">
              <div className="card-title">Details</div>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" {...register("category")}>
                {POST_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tags</label>
              <input className="form-input" {...register("tags")} placeholder="managed IT, security, Lagos" />
              <div className="form-hint">Comma-separated.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview modal */}
      <div
        className={`modal-backdrop${previewOpen ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) setPreviewOpen(false); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">Preview</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setPreviewOpen(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <h2 style={{ fontFamily: "var(--f-display)", fontSize: 26, fontWeight: 500, marginBottom: 8, fontVariationSettings: '"opsz" 144' }}>
              {watched.title || "Untitled post"}
            </h2>
            {watched.excerpt && (
              <p style={{ fontSize: 14, color: "var(--text-2)", marginBottom: 16 }}>{watched.excerpt}</p>
            )}
            {watched.body ? (
              <RenderDescription json={watched.body} />
            ) : (
              <p style={{ fontSize: 13, color: "var(--text-3)" }}>
                Start writing in the body to see a preview here.
              </p>
            )}
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setPreviewOpen(false)}>Close</button>
          </div>
        </div>
      </div>
    </form>
  );
}
