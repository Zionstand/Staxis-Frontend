"use client";

import React, { useEffect, useState } from "react";
import { Mail, Phone, Building2, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";
import Image from "next/image";

interface AdminMember {
  id: string;
  userId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  managedCompanies: { id: string; name: string }[];
}

const POSITION_STYLES: Record<string, string> = {
  SUPER_ADMIN: "bg-red-100 text-red-700",
  ADMIN: "bg-blue-100 text-blue-700",
  MODERATOR: "bg-violet-100 text-violet-700",
};

const TeamPage = () => {
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/team")
      .then((res) => setAdmins(res.data.admins))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading team..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin Team"
        description="All admin members and their assigned companies"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {admins.map((admin) => (
          <Card key={admin.id} className="overflow-hidden">
            {/* Position bar */}
            <div
              className={cn(
                "h-1",
                admin.position === "SUPER_ADMIN"
                  ? "bg-red-500"
                  : admin.position === "ADMIN"
                    ? "bg-blue-500"
                    : "bg-violet-500"
              )}
            />
            <CardContent className="pt-5 space-y-4">
              {/* Avatar + name */}
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0">
                  <Image
                    src={admin.image ?? DEFAULT_PROFILE_IMAGE}
                    alt={`${admin.firstName} ${admin.lastName}`}
                    fill
                    className="rounded-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm leading-tight truncate">
                    {admin.firstName} {admin.lastName}
                  </p>
                  <Badge
                    className={cn(
                      POSITION_STYLES[admin.position] ??
                        "bg-slate-100 text-slate-600",
                      "border-none text-[10px] font-bold mt-0.5"
                    )}
                  >
                    {admin.position.replace(/_/g, " ")}
                  </Badge>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-1.5">
                <a
                  href={`mailto:${admin.email}`}
                  className="text-xs text-slate-500 hover:text-primary flex items-center gap-1.5"
                >
                  <Mail className="size-3 shrink-0" />
                  <span className="truncate">{admin.email}</span>
                </a>
                {admin.phoneNumber && (
                  <a
                    href={`tel:${admin.phoneNumber}`}
                    className="text-xs text-slate-500 hover:text-primary flex items-center gap-1.5"
                  >
                    <Phone className="size-3 shrink-0" />
                    {admin.phoneNumber}
                  </a>
                )}
              </div>

              {/* Managed companies */}
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1.5 flex items-center gap-1">
                  <UserCheck className="size-3" />
                  IT Manager for
                </p>
                {admin.managedCompanies.length === 0 ? (
                  <p className="text-xs text-slate-300">No companies assigned</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {admin.managedCompanies.map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full"
                      >
                        <Building2 className="size-2.5" />
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {admins.length === 0 && (
          <div className="col-span-full text-center py-16 text-slate-400 text-sm">
            No admin team members found.
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamPage;
