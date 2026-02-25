"use client";

import React from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { TicketCard } from "./_components/TicketCard";
import { IconPlus } from "@tabler/icons-react";

// Mock data from your image
const tickets = [
  {
    id: "1",
    title: "Website Down",
    status: "IN PROGRESS",
    statusVariant: "warning", // Yellowish
    date: "2023-10-25",
    priority: "High",
  },
  {
    id: "2",
    title: "Update Logo",
    status: "RESOLVED",
    statusVariant: "success", // Greenish
    date: "2023-10-20",
    priority: "Low",
  },
];

const SupportPage = () => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start gap-2 md:items-center justify-between">
        <PageHeader back title="Support Tickets" />
        <Button className="w-full md:w-auto">
          <IconPlus /> New Ticket
        </Button>
      </div>

      <div className="space-y-2">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}
      </div>
    </div>
  );
};

export default SupportPage;
