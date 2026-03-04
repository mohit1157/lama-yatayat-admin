"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DriverProfile, User } from "@/lib/types";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Star, Loader2 } from "lucide-react";

interface DriverWithUser extends DriverProfile {
  user: User;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-red-100 text-red-700",
};

const PAGE_SIZE = 10;

export default function DriversPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);

  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: PAGE_SIZE.toString(),
  });
  if (tab !== "all") {
    queryParams.set("status", tab);
  }

  const { data, isLoading } = useQuery({
    queryKey: ["drivers", tab, page],
    queryFn: () =>
      api.get<DriverWithUser[]>(
        `/api/v1/admin/drivers?${queryParams.toString()}`
      ),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) =>
      api.put(`/api/v1/admin/drivers/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });

  const suspendMutation = useMutation({
    mutationFn: (id: string) =>
      api.put(`/api/v1/admin/drivers/${id}/suspend`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });

  const drivers = data?.data || [];
  const total = data?.meta?.total || 0;

  const columns: Column<DriverWithUser>[] = [
    {
      header: "Name",
      accessor: (driver) => (
        <span className="font-medium">{driver.user?.name || "---"}</span>
      ),
    },
    {
      header: "Email",
      accessor: (driver) => (
        <span className="text-muted-foreground">
          {driver.user?.email || "---"}
        </span>
      ),
    },
    {
      header: "Vehicle",
      accessor: (driver) =>
        `${driver.vehicle_make} ${driver.vehicle_model} ${driver.vehicle_year}`,
    },
    {
      header: "Status",
      accessor: (driver) => (
        <Badge
          variant="secondary"
          className={statusColors[driver.bg_check_status] || ""}
        >
          {driver.bg_check_status}
        </Badge>
      ),
    },
    {
      header: "Rating",
      accessor: (driver) => (
        <div className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-sm">
            {driver.rating_avg > 0 ? driver.rating_avg.toFixed(1) : "N/A"}
          </span>
          {driver.rating_count > 0 && (
            <span className="text-xs text-muted-foreground">
              ({driver.rating_count})
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Actions",
      accessor: (driver) => (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {driver.bg_check_status === "pending" && (
            <Button
              size="xs"
              className="bg-green-600 text-white hover:bg-green-700"
              onClick={() => approveMutation.mutate(driver.user_id)}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CheckCircle className="h-3 w-3" />
              )}
              Approve
            </Button>
          )}
          {driver.bg_check_status === "approved" && (
            <Button
              size="xs"
              variant="destructive"
              onClick={() => suspendMutation.mutate(driver.user_id)}
              disabled={suspendMutation.isPending}
            >
              {suspendMutation.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <XCircle className="h-3 w-3" />
              )}
              Suspend
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Drivers</h1>
        <p className="text-muted-foreground">
          Manage driver applications and accounts.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(val) => { setTab(val); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="suspended">Suspended</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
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
                  data={drivers}
                  total={total}
                  page={page}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
