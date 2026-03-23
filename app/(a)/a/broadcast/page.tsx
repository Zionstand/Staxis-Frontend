"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PageHeader } from "@/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconPlus, IconSend, IconTrash, IconUsers } from "@tabler/icons-react";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Broadcast {
  id: string;
  subject: string;
  recipientCount: number;
  sentAt: string;
  sentBy: { firstName: string; lastName: string; email: string } | null;
  content: string;
  targetTracks: { id: string; label: string; color: string }[];
}

const BroadcastPage = () => {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Broadcast | null>(null);
  const [toDelete, setToDelete] = useState<Broadcast | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get("/broadcast")
      .then((res) => setBroadcasts(res.data.broadcasts))
      .catch(() => toast.error("Failed to load broadcasts"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/broadcast/${toDelete.id}`);
      setBroadcasts((prev) => prev.filter((b) => b.id !== toDelete.id));
      toast.success("Broadcast deleted");
      setToDelete(null);
    } catch {
      toast.error("Failed to delete broadcast");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
        <PageHeader
          back
          title="Broadcast"
          description="Email announcements sent to your users"
        />
        <Button onClick={() => router.push("/a/broadcast/new")}>
          <IconPlus size={16} className="mr-1.5" />
          New Broadcast
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading..." />
        </div>
      ) : broadcasts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
          <div className="p-4 rounded-full bg-muted">
            <IconSend size={28} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">No broadcasts sent yet</p>
          <p className="text-xs text-muted-foreground max-w-xs">
            Send your first broadcast email to notify all or selected users.
          </p>
          <Button
            size="sm"
            className="mt-1"
            onClick={() => router.push("/a/broadcast/new")}
          >
            <IconPlus size={14} className="mr-1.5" />
            Create Broadcast
          </Button>
        </div>
      ) : (
        <Card className="py-2">
          <CardContent className="px-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Recipients</TableHead>
                  <TableHead>Sent by</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {broadcasts.map((b) => (
                  <TableRow
                    key={b.id}
                    className="cursor-pointer hover:bg-muted/40"
                    onClick={() => setSelected(b)}
                  >
                    <TableCell className="font-medium">{b.subject}</TableCell>
                    <TableCell>
                      {!b.targetTracks || b.targetTracks.length === 0 ? (
                        <Badge variant="secondary" className="gap-1 text-xs">
                          <IconUsers size={11} />
                          All Users
                        </Badge>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {b.targetTracks.map((t) => (
                            <span
                              key={t.id}
                              className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                              style={{ backgroundColor: t.color }}
                            >
                              {t.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="gap-1.5">
                        <IconUsers size={12} />
                        {b.recipientCount.toLocaleString()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {b.sentBy
                        ? `${b.sentBy.firstName} ${b.sentBy.lastName}`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {new Date(b.sentAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setToDelete(b)}
                      >
                        <IconTrash size={15} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!toDelete} onOpenChange={() => setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete broadcast?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{toDelete?.subject}&rdquo; will be removed from the list.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Broadcast detail dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{selected?.subject}</DialogTitle>
            <div className="flex items-center gap-3 pt-1 flex-wrap">
              <Badge variant="secondary" className="gap-1.5 text-xs">
                <IconUsers size={11} />
                {selected?.recipientCount.toLocaleString()} recipients
              </Badge>
              {selected?.sentBy && (
                <span className="text-xs text-muted-foreground">
                  Sent by {selected.sentBy.firstName} {selected.sentBy.lastName}
                </span>
              )}
              <span className="text-xs text-muted-foreground">
                {selected &&
                  new Date(selected.sentAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
              </span>
            </div>
          </DialogHeader>
          <div
            className="prose prose-sm dark:prose-invert max-w-none mt-2 text-sm"
            dangerouslySetInnerHTML={{ __html: selected?.content ?? "" }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BroadcastPage;
