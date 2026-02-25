import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const TicketCard = ({ ticket }: { ticket: any }) => {
  return (
    <Card>
      <CardContent className="flex gap-4 flex-col md:flex-row items-start md:items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-start gap-2">
            <CardTitle>{ticket.title}</CardTitle>
            <Badge
              variant="outline"
              className={cn(
                "font-bold px-2 py-0.5 text-[10px] border-none",
                ticket.status === "IN PROGRESS"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700",
              )}
            >
              {ticket.status}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <span>Created on {ticket.date}</span>
            <span>•</span>
            <span>
              Priority:{" "}
              <span
                className={
                  ticket.priority === "High" ? "text-red-500 font-bold" : ""
                }
              >
                {ticket.priority}
              </span>
            </span>
          </div>
        </div>

        <Button size="sm" variant="outline" className="w-full md:w-auto">
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};
