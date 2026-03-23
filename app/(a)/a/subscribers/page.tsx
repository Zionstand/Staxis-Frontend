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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { IconDots } from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";

interface Subscriber {
  id: string;
  name: string;
  selectedPlans: string[];
  status: string;
  amount: number;
  nextBilling: string | null;
  paymentVerified: boolean;
  users: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  }>;
}

const SubscriberManagement = () => {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchSubscribers = (q = "") => {
    setLoading(true);
    const params = q ? { search: q } : {};
    api
      .get("/admin/subscribers", { params })
      .then((res) => setSubscribers(res.data.companies))
      .catch(() => toast.error("Failed to load subscribers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    fetchSubscribers(e.target.value);
  };

  const updateStatus = async (companyId: string, status: string) => {
    try {
      await api.patch("/admin/subscribers/" + companyId + "/status", {
        status,
      });
      toast.success("Status updated");
      fetchSubscribers(search);
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Subscribers"
        description="Manage your platform and subscribers"
        back
      />
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search company or plan..."
          className="pl-10"
          value={search}
          onChange={handleSearch}
        />
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader text="Loading..." />
        </div>
      ) : (
        <Card className="py-2">
          <CardContent className="px-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Plans</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Next Billing</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscribers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-8"
                    >
                      No subscribers found
                    </TableCell>
                  </TableRow>
                ) : (
                  subscribers.map((sub) => {
                    const contact = sub.users[0];
                    const nextBilling = sub.nextBilling
                      ? new Date(sub.nextBilling).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—";
                    return (
                      <TableRow
                        key={sub.id}
                        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-900"
                        onClick={() => router.push(`/a/subscribers/${sub.id}`)}
                      >
                        <TableCell className="font-medium">
                          {sub.name}
                        </TableCell>
                        <TableCell>
                          {contact ? (
                            <div>
                              <p className="text-xs font-medium">
                                {contact.firstName} {contact.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {contact.email}
                              </p>
                            </div>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {sub.selectedPlans.map((p) => (
                              <Badge
                                key={p}
                                variant="secondary"
                                className="text-[10px]"
                              >
                                {p}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={sub.status} />
                        </TableCell>
                        <TableCell className="font-medium">
                          {sub.amount > 0
                            ? "₦" + sub.amount.toLocaleString()
                            : "—"}
                        </TableCell>
                        <TableCell>{nextBilling}</TableCell>
                        <TableCell
                          className="flex items-end justify-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost">
                                <IconDots />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => updateStatus(sub.id, "ACTIVE")}
                              >
                                Activate
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-amber-600"
                                onClick={() => updateStatus(sub.id, "PAST_DUE")}
                              >
                                Mark Past Due
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() =>
                                  updateStatus(sub.id, "CANCELLED")
                                }
                              >
                                Cancel Plan
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    PAST_DUE: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-500",
  };
  return (
    <Badge
      className={
        (styles[status] || "bg-slate-100 text-slate-600") +
        " border-none px-3 py-1 rounded-lg font-bold text-[11px]"
      }
    >
      {status.replace("_", " ")}
    </Badge>
  );
};

export default SubscriberManagement;
