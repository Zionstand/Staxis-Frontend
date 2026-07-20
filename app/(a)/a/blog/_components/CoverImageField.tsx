"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { uploadPostCover } from "@/lib/blog-api";

// Cover-image drop zone shared by the new-post and edit-post screens,
// styled for the `.staxis-app` admin surface.
export function CoverImageField({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) return toast.error("Only PNG, JPG, or WEBP files are supported.");
    if (file.size > 10 * 1024 * 1024) return toast.error("Image must be under 10 MB.");
    setUploading(true);
    try {
      const url = await uploadPostCover(file);
      onChange(url);
    } catch {
      toast.error("Cover image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const input = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/png,image/jpeg,image/jpg,image/webp"
      hidden
      onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
    />
  );

  if (value) {
    return (
      <div>
        <div style={{ borderRadius: "var(--r-md)", overflow: "hidden", border: "1px solid var(--line)", aspectRatio: "16/9" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Cover" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button type="button" className="btn btn-ghost btn-sm" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
            {uploading ? "Uploading…" : "Replace"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--signal)" }} onClick={() => onChange(null)}>
            Remove
          </button>
        </div>
        {input}
      </div>
    );
  }

  return (
    <>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => !uploading && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? "var(--signal)" : "var(--line-strong)"}`,
          background: isDragging ? "var(--signal-tint)" : "var(--bone-2)",
          borderRadius: "var(--r-md)",
          aspectRatio: "16/9",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          cursor: "pointer",
          textAlign: "center",
          transition: "border-color .15s, background .15s",
        }}
      >
        {uploading ? (
          <p style={{ fontSize: 13, color: "var(--text-2)" }}>Uploading…</p>
        ) : (
          <>
            <p style={{ fontSize: 13.5, fontWeight: 500 }}>Upload cover image</p>
            <p style={{ fontSize: 12, color: "var(--text-2)" }}>Drag &amp; drop or click to select</p>
            <p style={{ fontSize: 11.5, color: "var(--text-3)" }}>PNG, JPG, WEBP · max 10 MB</p>
          </>
        )}
      </div>
      {input}
    </>
  );
}
