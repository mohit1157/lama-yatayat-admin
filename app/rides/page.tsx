"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Ride } from "@/lib/types";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

const statusColors: Record<string, string> = {
  requested: "bg-blue-100 text-blue-700",
  matching: "bg-yellow-100 text-yellow-700",
  matched: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const PAGE_SIZE = 10;

export default function RidesPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");

  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: PAGE_SIZE.toString(),
  });
  if (statusFilter !== "all") {
    queryParams.set("status", statusFilter);
  }

  const { data, isLoading } = useQuery({
    queryKey: ["rides", page, statusFilter],
    queryFn: () =>
      api.get<Ride[]>(`/api/v1/admin/rides?${queryParams.toString()}`),
  });

  const rides = data?.data || [];
  const total = data?.meta?.total || 0;

  const columns: Column<Ride>[] = [
    {
      header: "ID",
      accessor: (ride) => (
        <span className="font-mono text-xs">{ride.id.slice(0, 8)}</span>
      ),
    },
    {
      header: "Status",
      accessor: (ride) => (
        <Badge
          variant="secondary"
          className={statusColors[ride.status] || ""}
        >
          {ride.status.replace("_", " ")}
        </Badge>
      ),
    },
    {
      header: "Pickup",
      accessor: (ride) => (
        <span className="max-w-[180px] truncate block">
          {ride.pickup_addr}
        </span>
      ),
    },
    {
      header: "Dropoff",
      accessor: (ride) => (
        <span className="max-w-[180px] truncate block">
          {ride.dropoff_addr}
        </span>
      ),
    },
    {
      header: "Fare",
      accessor: (ride) => `$${ride.fare_amount.toFixed(2)}`,
    },
    {
      header: "Date",
      accessor: (ride) => new Date(ride.created_at).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Rides</h1>
        <p className="text-muted-foreground">
          Manage and monitor all rides on the platform.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setPage(1); }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="requested">Requested</SelectItem>
            <SelectItem value="matching">Matching</SelectItem>
            <SelectItem value="matched">Matched</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 w-full animate-pulse rounded bg-gray-100"
                />
              ))}
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={rides}
              total={total}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              onRowClick={(ride) => router.push(`/rides/${ride.id}`)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
