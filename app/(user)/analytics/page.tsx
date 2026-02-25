"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { PageHeader } from "@/components/PageHeader";

// Data matching the "Website Visits" chart
const visitData = [
  { day: "Mon", visits: 4100 },
  { day: "Tue", visits: 3000 },
  { day: "Wed", visits: 2000 },
  { day: "Thu", visits: 2800 },
  { day: "Fri", visits: 1900 },
  { day: "Sat", visits: 2400 },
  { day: "Sun", visits: 3600 },
];

// Data matching the "Page Load Speed" chart
const speedData = [
  { day: "Mon", speed: 2.4 },
  { day: "Tue", speed: 1.2 },
  { day: "Wed", speed: 3.8 },
  { day: "Thu", speed: 3.9 },
  { day: "Fri", speed: 4.8 },
  { day: "Sat", speed: 3.8 },
  { day: "Sun", speed: 4.2 },
];

const page = () => {
  return (
    <div>
      <PageHeader back title="Analytics" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <div>
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Website Visits</CardTitle>
              <CardDescription>Daily unique visitors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={visitData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f1f5f9"
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f8fafc" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar
                      dataKey="visits"
                      fill="#880808" // Brand Wine Red
                      radius={[6, 6, 0, 0]}
                      barSize={45}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Page Load Speed Line Chart */}
        <div>
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Page Load Speed</CardTitle>
              <CardDescription>Average load time (seconds)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={speedData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f1f5f9"
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <YAxis
                      domain={[0, 8]} // Matching the 0-8 scale in your image
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="speed"
                      stroke="#000000" // Black line as per image
                      strokeWidth={2}
                      dot={{
                        fill: "#ffffff",
                        stroke: "#000000",
                        strokeWidth: 2,
                        r: 4,
                      }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default page;
