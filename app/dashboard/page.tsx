"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Ride, RideStats } from "@/lib/types";
import { StatCard } from "@/components/stat-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Car,
  Activity,
  DollarSign,
  CalendarDays,
} from "lucide-react";

const statusColors: Record<string, string> = {
  requested: "bg-blue-100 text-blue-700",
  matching: "bg-yellow-100 text-yellow-700",
  matched: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function SkeletonCard() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
      </CardHeader>
      <CardContent>
        <div className="h-8 w-16 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-3 w-32 animate-pulse rounded bg-gray-200" />
      </CardContent>
    </Card>
  );
}

function SkeletonTable() {
  return (
    <Card>
      <CardHeader>
        <div className="h-5 w-28 animate-pulse rounded bg-gray-200" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-10 w-full animate-pulse rounded bg-gray-100"
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get<RideStats>("/api/v1/admin/stats"),
  });

  const { data: ridesData, isLoading: ridesLoading } = useQuery({
    queryKey: ["recent-rides"],
    queryFn: () => api.get<Ride[]>("/api/v1/admin/rides?limit=5"),
  });

  const stats = statsData?.data;
  const rides = ridesData?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your ride-sharing platform.
        </p>
      </div>

      {/* Stat cards */}
      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Rides Today"
            value={stats?.rides_today ?? 0}
            description="Total rides requested today"
            icon={<Car className="h-4 w-4" />}
          />
          <StatCard
            title="Active Rides"
            value={stats?.active_rides ?? 0}
            description="Currently in progress"
            icon={<Activity className="h-4 w-4" />}
          />
          <StatCard
            title="Revenue Today"
            value={`$${(stats?.revenue_today ?? 0).toFixed(2)}`}
            description="Total fare revenue today"
            icon={<DollarSign className="h-4 w-4" />}
          />
          <StatCard
            title="Rides This Week"
            value={stats?.rides_week ?? 0}
            description="Total rides this week"
            icon={<CalendarDays className="h-4 w-4" />}
          />
        </div>
      )}

      {/* Recent rides */}
      {ridesLoading ? (
        <SkeletonTable />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Recent Rides</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pickup</TableHead>
                  <TableHead>Dropoff</TableHead>
                  <TableHead>Fare</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rides.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No recent rides.
                    </TableCell>
                  </TableRow>
                ) : (
                  rides.map((ride) => (
                    <TableRow key={ride.id}>
                      <TableCell className="font-mono text-xs">
                        {ride.id.slice(0, 8)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={statusColors[ride.status] || ""}
                        >
                          {ride.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {ride.pickup_addr}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {ride.dropoff_addr}
                      </TableCell>
                      <TableCell>${ride.fare_amount.toFixed(2)}</TableCell>
                      <TableCell>
                        {new Date(ride.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
