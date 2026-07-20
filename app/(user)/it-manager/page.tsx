"use client";

import React, { useEffect, useState } from "react";
import { Mail, Phone, MessageSquarePlus, UserX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";
import { Loader } from "@/components/Loader";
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

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ITManagerPage() {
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
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading your IT manager..." />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Your dedicated IT manager</h1>
          <p className="page-sub">Your assigned support contacts for technical assistance</p>
        </div>
      </div>

      {managers.length === 0 ? (
        <div className="card card-lg">
          <div className="empty">
            <div className="notif-icon" style={{ width: 56, height: 56 }}>
              <UserX className="size-6" style={{ color: "var(--text-3)" }} />
            </div>
            <div className="empty-title">No IT manager assigned yet</div>
            <div className="empty-sub">
              Your dedicated IT manager will appear here once assigned by our team.
              In the meantime, you can raise a support ticket.
            </div>
            <Link href="/support" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              Open a support ticket
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 720 }}>
          {managers.map((manager) => (
            <div className="card card-lg" key={manager.id}>
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-start" }}>
                <Image
                  width={88}
                  height={88}
                  src={manager.image ?? DEFAULT_PROFILE_IMAGE}
                  alt={`${manager.firstName} ${manager.lastName}`}
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "1px solid var(--line-strong)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <h2 style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 500, letterSpacing: "-0.01em", fontVariationSettings: '"opsz" 144' }}>
                      {manager.firstName} {manager.lastName}
                    </h2>
                    <span className="tag tag-danger">
                      {POSITION_LABELS[manager.position] ?? manager.position}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 4 }}>
                    Assigned {fmtDate(manager.assignedAt)}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 14 }}>
                    <a href={`mailto:${manager.email}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-2)" }}>
                      <Mail className="size-4" style={{ color: "var(--signal)" }} />
                      {manager.email}
                    </a>
                    {manager.phoneNumber && (
                      <a href={`tel:${manager.phoneNumber}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-2)" }}>
                        <Phone className="size-4" style={{ color: "var(--signal)" }} />
                        {manager.phoneNumber}
                      </a>
                    )}
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <Link href="/support" className="btn btn-primary btn-sm">
                      <MessageSquarePlus className="size-4" />
                      Send a message
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
