"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

import { PageHeader } from "@/components/PageHeader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Paperclip, Search, X } from "lucide-react";
import { IconSend, IconUsers } from "@tabler/icons-react";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Recipient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: { name: string } | null;
}

const schema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
});

const NewBroadcastPage = () => {
  const router = useRouter();

  // Recipients state
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [filtered, setFiltered] = useState<Recipient[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [recipientSearch, setRecipientSearch] = useState("");
  const [loadingRecipients, setLoadingRecipients] = useState(true);

  // Sending state
  const [sending, setSending] = useState(false);

  // Attachments
  const [attachments, setAttachments] = useState<File[]>([]);

  // Editor word count
  const [wordCount, setWordCount] = useState(0);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "" },
  });

  // TipTap editor (HTML output — not JSON)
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
      Image.configure({
        HTMLAttributes: { class: "max-w-full rounded-md my-4" },
      }),
    ],
    editorProps: {
      attributes: {
        class:
          "tiptap-editor min-h-[400px] focus:outline-none px-5 py-4 w-full text-sm text-foreground",
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
    },
    immediatelyRender: false,
  });

  // Load all recipients
  useEffect(() => {
    api
      .get("/broadcast/recipients")
      .then((res) => {
        setRecipients(res.data.users);
        setFiltered(res.data.users);
        // Pre-select all
        setSelected(new Set(res.data.users.map((u: Recipient) => u.id)));
      })
      .catch(() => toast.error("Failed to load recipients"))
      .finally(() => setLoadingRecipients(false));
  }, []);

  // Filter recipients by search
  useEffect(() => {
    const q = recipientSearch.toLowerCase();
    if (!q) {
      setFiltered(recipients);
    } else {
      setFiltered(
        recipients.filter(
          (r) =>
            r.firstName.toLowerCase().includes(q) ||
            r.lastName.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.company?.name.toLowerCase().includes(q),
        ),
      );
    }
  }, [recipientSearch, recipients]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const someFilteredSelected = filtered.some((r) => selected.has(r.id));

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filtered.forEach((r) => next.delete(r.id));
      } else {
        filtered.forEach((r) => next.add(r.id));
      }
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
    if (selected.size === 0) {
      toast.error("Please select at least one recipient");
      return;
    }
    const html = editor?.getHTML() ?? "";
    if (!html || html === "<p></p>") {
      toast.error("Please write the email body");
      return;
    }

    setSending(true);
    try {
      const toBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () =>
            resolve((reader.result as string).split(",")[1]);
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
        ...(attachmentData.length > 0 && { attachments: attachmentData }),
      });
      toast.success(res.data.message ?? "Broadcast sent!");
      router.push("/a/broadcast");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        back
        title="New Broadcast"
        description="Compose and send an email to selected users"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Subject */}
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Important platform update"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Recipients */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FormLabel className="text-sm font-medium">Recipients</FormLabel>
              <div className="flex items-center gap-2">
                {selected.size > 0 && (
                  <Badge variant="secondary" className="gap-1.5 text-xs">
                    <IconUsers size={11} />
                    {selected.size.toLocaleString()} selected
                  </Badge>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={recipients.length === 0}
                  onClick={() => {
                    if (selected.size > 0) {
                      setSelected(new Set());
                    } else {
                      setSelected(new Set(recipients.map((r) => r.id)));
                    }
                  }}
                >
                  {selected.size > 0 ? "Deselect all" : "Select all"}
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden gap-2">
              <CardHeader className="border-b">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email or company..."
                    className="pl-8"
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                {loadingRecipients ? (
                  <div className="flex items-center justify-center h-28">
                    <Loader text="Loading recipients..." />
                  </div>
                ) : filtered.length === 0 ? (
                  <p className="text-center text-xs text-muted-foreground py-8">
                    No users found
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto">
                    <Table className="w-full text-sm">
                      <TableHeader className="sticky top-0 bg-card border-b z-10">
                        <TableRow>
                          <TableHead className="w-10 px-3 py-2 text-left">
                            <input
                              type="checkbox"
                              checked={allFilteredSelected}
                              ref={(el) => {
                                if (el)
                                  el.indeterminate =
                                    !allFilteredSelected &&
                                    someFilteredSelected;
                              }}
                              onChange={toggleAll}
                              aria-label="Select all visible"
                              className="h-4 w-4 cursor-pointer rounded accent-primary"
                            />
                          </TableHead>
                          <TableHead className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                            Name
                          </TableHead>
                          <TableHead className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                            Email
                          </TableHead>
                          <TableHead className="px-3 py-2 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">
                            Company
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filtered.map((r) => (
                          <TableRow
                            key={r.id}
                            className={cn(
                              "border-b last:border-0 cursor-pointer transition-colors",
                              selected.has(r.id)
                                ? "bg-primary/5"
                                : "hover:bg-muted/40",
                            )}
                            onClick={() => toggleOne(r.id)}
                          >
                            <TableCell className="w-10 px-3 py-2">
                              <input
                                type="checkbox"
                                checked={selected.has(r.id)}
                                onChange={() => toggleOne(r.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="h-4 w-4 cursor-pointer rounded accent-primary"
                              />
                            </TableCell>
                            <TableCell className="px-3 py-2 font-medium text-xs">
                              {r.firstName} {r.lastName}
                            </TableCell>
                            <TableCell className="px-3 py-2 text-xs text-muted-foreground">
                              {r.email}
                            </TableCell>
                            <TableCell className="px-3 py-2 text-xs text-muted-foreground hidden sm:table-cell">
                              {r.company?.name ?? "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Attachments */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FormLabel className="text-sm font-medium">Attachments</FormLabel>
              <label
                htmlFor="broadcast-attachments"
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Paperclip className="h-3.5 w-3.5" />
                Add files
                <input
                  id="broadcast-attachments"
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (!files.length) return;
                    setAttachments((prev) => {
                      const existing = new Set(
                        prev.map((f) => f.name + f.size),
                      );
                      return [
                        ...prev,
                        ...files.filter((f) => !existing.has(f.name + f.size)),
                      ];
                    });
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachments.map((file, i) => (
                  <div
                    key={`${file.name}-${file.size}-${i}`}
                    className="flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs"
                  >
                    <Paperclip className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="max-w-45 truncate">{file.name}</span>
                    <span className="text-muted-foreground shrink-0">
                      ({(file.size / 1024).toFixed(0)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) =>
                          prev.filter((_, idx) => idx !== i),
                        )
                      }
                      className="ml-0.5 text-muted-foreground hover:text-destructive transition-colors"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Email body */}
          <div className="space-y-2">
            <FormLabel className="text-sm font-medium">Email body</FormLabel>
            <Card className="p-0 focus-within:ring-2 focus-within:ring-ring focus-within:border-ring transition-shadow">
              <CardContent className="p-0">
                <Menubar editor={editor} />
                <EditorContent editor={editor} />
                <div className="px-5 py-2 border-t border-input flex justify-end">
                  <span className="text-xs text-muted-foreground">
                    {wordCount} {wordCount === 1 ? "word" : "words"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Send */}
          <div className="flex items-center justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/a/broadcast")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={sending || selected.size === 0}>
              {sending ? (
                <Loader text="Sending..." />
              ) : (
                <>
                  <IconSend size={15} className="mr-1.5" />
                  Send to {selected.size.toLocaleString()} recipient
                  {selected.size !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default NewBroadcastPage;
