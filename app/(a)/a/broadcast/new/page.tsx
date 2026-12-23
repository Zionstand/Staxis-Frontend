"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import { CustomTextStyle } from "@/components/text-editor/extensions";
import { Menubar } from "@/components/text-editor/Menubar";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";

interface Track { id: string; label: string; title: string; color: string }
interface Recipient {
  id: string; firstName: string; lastName: string; email: string;
  company: { name: string } | null;
  tracks: { id: string; label: string; color: string }[];
}

const schema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
});

export default function NewBroadcastPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();

  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedTrackIds, setSelectedTrackIds] = useState<Set<string>>(new Set());
  const [includeOnDemand, setIncludeOnDemand] = useState(false);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [filtered, setFiltered] = useState<Recipient[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [recipientSearch, setRecipientSearch] = useState("");
  const [loadingRecipients, setLoadingRecipients] = useState(true);
  const [sending, setSending] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [wordCount, setWordCount] = useState(0);

  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "" },
  });

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-2 hover:opacity-75",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      CustomTextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Image.configure({ HTMLAttributes: { class: "max-w-full rounded-md my-4" } }),
    ],
    editorProps: {
      attributes: {
        class: "tiptap-editor min-h-[400px] focus:outline-none px-5 py-4 w-full text-sm",
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (!allowed) return;
    api.get("/broadcast/tracks")
      .then((res) => setTracks(res.data.tracks))
      .catch(() => toast.error("Failed to load tracks"));
  }, [allowed]);

  useEffect(() => {
    if (!allowed) return;
    setLoadingRecipients(true);
    const params = new URLSearchParams();
    selectedTrackIds.forEach((id) => params.append("trackIds", id));
    if (includeOnDemand) params.append("includeOnDemand", "true");
    api.get(`/broadcast/recipients?${params.toString()}`)
      .then((res) => {
        const users: Recipient[] = res.data.users;
        setRecipients(users);
        setFiltered(users);
        setSelected(new Set(users.map((u) => u.id)));
      })
      .catch(() => toast.error("Failed to load recipients"))
      .finally(() => setLoadingRecipients(false));
  }, [allowed, selectedTrackIds, includeOnDemand]);

  useEffect(() => {
    const q = recipientSearch.toLowerCase();
    if (!q) setFiltered(recipients);
    else
      setFiltered(
        recipients.filter(
          (r) =>
            r.firstName.toLowerCase().includes(q) ||
            r.lastName.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.company?.name.toLowerCase().includes(q),
        ),
      );
  }, [recipientSearch, recipients]);

  const toggleTrack = (trackId: string) => {
    setSelectedTrackIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
    setRecipientSearch("");
  };
  const selectAllUsers = () => {
    setSelectedTrackIds(new Set());
    setIncludeOnDemand(false);
    setRecipientSearch("");
  };

  const allFilteredSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) filtered.forEach((r) => next.delete(r.id));
      else filtered.forEach((r) => next.add(r.id));
      return next;
    });
  };
  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onSubmit = async (values: z.infer<typeof schema>) => {
    if (selected.size === 0) return toast.error("Please select at least one recipient");
    const html = editor?.getHTML() ?? "";
    if (!html || html === "<p></p>") return toast.error("Please write the email body");

    setSending(true);
    try {
      const toBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve((reader.result as string).split(",")[1]);
          reader.onerror = reject;
        });

      const attachmentData = await Promise.all(
        attachments.map(async (file) => ({
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          base64Content: await toBase64(file),
        })),
      );

      const res = await api.post("/broadcast", {
        subject: values.subject,
        content: html,
        recipientIds: Array.from(selected),
        targetTrackIds: Array.from(selectedTrackIds),
        includeOnDemand,
        ...(attachmentData.length > 0 && { attachments: attachmentData }),
      });
      toast.success(res.data.message ?? "Broadcast sent!");
      router.push("/a/broadcast");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  const isAllUsers = selectedTrackIds.size === 0 && !includeOnDemand;

  if (!allowed) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="page-header">
        <div>
          <NextLink href="/a/broadcast" className="card-link" style={{ fontSize: 13 }}>← Back to broadcasts</NextLink>
          <h1 className="page-title" style={{ marginTop: 6 }}>New broadcast</h1>
          <p className="page-sub">Compose and send an email to selected users</p>
        </div>
        <button className="btn btn-primary" type="submit" disabled={sending}>
          {sending ? "Sending…" : `Send to ${selected.size} recipient${selected.size === 1 ? "" : "s"}`}
        </button>
      </div>

      <div className="detail-grid">
        {/* Compose */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="form-group">
              <label className="form-label">Subject <span className="req">*</span></label>
              <input
                className="form-input"
                {...register("subject")}
                placeholder="What is this email about?"
              />
              {errors.subject && <p className="form-error">{errors.subject.message}</p>}
            </div>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ borderBottom: "1px solid var(--line)" }}>
              <Menubar editor={editor} />
            </div>
            <EditorContent editor={editor} />
            <div
              style={{
                borderTop: "1px solid var(--line)",
                padding: "8px 16px",
                fontSize: 11.5,
                color: "var(--text-3)",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>{wordCount} word{wordCount === 1 ? "" : "s"}</span>
              <span>Rich text · sent as HTML email</span>
            </div>
          </div>

          {/* Attachments */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Attachments</div>
                <div className="card-sub">Optional files to include</div>
              </div>
              <label className="btn btn-ghost btn-sm" style={{ cursor: "pointer" }}>
                + Add file
                <input
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length) setAttachments((prev) => [...prev, ...files]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            {attachments.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-2)" }}>No attachments.</p>
            ) : (
              attachments.map((file, i) => (
                <div className="list-item" key={`${file.name}-${i}`}>
                  <div className="list-body">
                    <div className="list-title">{file.name}</div>
                    <div className="list-sub">{(file.size / 1024).toFixed(0)} KB</div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    type="button"
                    style={{ color: "var(--signal)" }}
                    onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audience */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Audience</div>
                <div className="card-sub">Filter by track, or send to everyone</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`tag ${isAllUsers ? "tag-danger" : "tag-neutral"}`}
                style={{ cursor: "pointer", border: "none" }}
                onClick={selectAllUsers}
              >
                All users
              </button>
              {tracks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`tag ${selectedTrackIds.has(t.id) ? "tag-danger" : "tag-neutral"}`}
                  style={{ cursor: "pointer", border: "none" }}
                  onClick={() => toggleTrack(t.id)}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                className={`tag ${includeOnDemand ? "tag-danger" : "tag-neutral"}`}
                style={{ cursor: "pointer", border: "none" }}
                onClick={() => setIncludeOnDemand((v) => !v)}
              >
                On-Demand Customers
              </button>
            </div>
          </div>

          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Recipients</div>
                <div className="card-sub">
                  {selected.size} of {recipients.length} selected
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" type="button" onClick={toggleAll} disabled={filtered.length === 0}>
                {allFilteredSelected ? "Deselect all" : "Select all"}
              </button>
            </div>

            <div className="form-group">
              <input
                className="form-input"
                placeholder="Search recipients…"
                value={recipientSearch}
                onChange={(e) => setRecipientSearch(e.target.value)}
              />
            </div>

            {loadingRecipients ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "24px 0" }}>
                <Loader text="Loading recipients..." />
              </div>
            ) : filtered.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-2)" }}>No recipients match this filter.</p>
            ) : (
              <div style={{ maxHeight: 420, overflowY: "auto" }}>
                {filtered.map((r) => (
                  <label
                    key={r.id}
                    className="list-item"
                    style={{ cursor: "pointer", alignItems: "center" }}
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleOne(r.id)}
                      style={{ width: 16, height: 16, accentColor: "var(--signal)", flexShrink: 0 }}
                    />
                    <div className="list-body">
                      <div className="list-title">{r.firstName} {r.lastName}</div>
                      <div className="list-sub">{r.email}{r.company ? ` · ${r.company.name}` : ""}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
