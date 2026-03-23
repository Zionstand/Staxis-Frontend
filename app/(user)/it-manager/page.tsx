"use client";

import React, { useEffect, useState } from "react";
import { Mail, Phone, MessageSquarePlus, UserX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";
import Image from "next/image";
import Link from "next/link";
import api from "@/lib/api";

interface ITManager {
  id: string;
  adminId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  assignedAt: string;
}

const POSITION_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  MODERATOR: "Moderator",
};

const ITManagerPage = () => {
  const [managers, setManagers] = useState<ITManager[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/user/my-managers")
      .then((res) => setManagers(res.data.managers))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading your IT Manager..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        back
        title="Your Dedicated IT Manager"
        description="Your assigned support contacts for technical assistance"
      />

      {managers.length === 0 ? (
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
            <div className="size-14 rounded-full bg-slate-100 flex items-center justify-center">
              <UserX className="size-6 text-slate-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-700">
                No IT Manager assigned yet
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Your dedicated IT Manager will appear here once assigned by our
                team. In the meantime, you can raise a support ticket.
              </p>
            </div>
            <Button asChild variant="outline" className="mt-2">
              <Link href="/support">Open a Support Ticket</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {managers.map((manager) => (
            <Card key={manager.id}>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-5 items-start">
                  {/* Avatar */}
                  <div className="relative size-24 shrink-0">
                    <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
                    <Image
                      width={96}
                      height={96}
                      src={manager.image ?? DEFAULT_PROFILE_IMAGE}
                      alt={`${manager.firstName} ${manager.lastName}`}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold">
                          {manager.firstName} {manager.lastName}
                        </h2>
                        <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold">
                          {POSITION_LABELS[manager.position] ?? manager.position}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Assigned{" "}
                        {new Date(manager.assignedAt).toLocaleDateString(
                          "en-GB",
                          { day: "numeric", month: "short", year: "numeric" }
                        )}
                      </p>
                    </div>

                    {/* Contact row */}
                    <div className="flex flex-wrap gap-4">
                      <a
                        href={`mailto:${manager.email}`}
                        className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-primary transition-colors"
                      >
                        <Mail className="size-4 text-primary" />
                        {manager.email}
                      </a>
                      {manager.phoneNumber && (
                        <a
                          href={`tel:${manager.phoneNumber}`}
                          className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-primary transition-colors"
                        >
                          <Phone className="size-4 text-primary" />
                          {manager.phoneNumber}
                        </a>
                      )}
                    </div>

                    {/* CTA */}
                    <div className="pt-1">
                      <Button asChild size="sm" className="gap-2">
                        <Link
                          href={`/support/new?subject=Message for ${manager.firstName} ${manager.lastName}`}
                        >
                          <MessageSquarePlus className="size-4" />
                          Send a Message
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ITManagerPage;
