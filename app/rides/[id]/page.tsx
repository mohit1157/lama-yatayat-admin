"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Ride } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  MapPin,
  Clock,
  RefreshCw,
} from "lucide-react";

const statusColors: Record<string, string> = {
  requested: "bg-blue-100 text-blue-700",
  matching: "bg-yellow-100 text-yellow-700",
  matched: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function formatDateTime(value: string | null) {
  if (!value) return "---";
  return new Date(value).toLocaleString();
}

export default function RideDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rideId = params.id as string;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["ride", rideId],
    queryFn: () => api.get<Ride>(`/api/v1/rides/${rideId}`),
    enabled: !!rideId,
  });

  const ride = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <Card>
          <CardContent className="space-y-4 py-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-6 w-full animate-pulse rounded bg-gray-100"
              />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !ride) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Card>
          <CardContent className="flex h-48 items-center justify-center">
            <p className="text-muted-foreground">Ride not found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ride Details</h1>
          <p className="font-mono text-sm text-muted-foreground">{ride.id}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Ride Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Ride Information</CardTitle>
              <Badge
                variant="secondary"
                className={statusColors[ride.status] || ""}
              >
                {ride.status.replace("_", " ")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Pickup
                </p>
                <p className="text-sm">{ride.pickup_addr}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Dropoff
                </p>
                <p className="text-sm">{ride.dropoff_addr}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Fare
                </p>
                <p className="text-lg font-semibold">
                  ${ride.fare_amount.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Round Trip
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {ride.is_round_trip ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            {ride.batch_id && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Batch ID
                </p>
                <p className="font-mono text-xs">{ride.batch_id}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timestamps */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Timestamps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Created
                </span>
                <span className="text-sm">
                  {formatDateTime(ride.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Matched
                </span>
                <span className="text-sm">
                  {formatDateTime(ride.matched_at)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Started
                </span>
                <span className="text-sm">
                  {formatDateTime(ride.started_at)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Completed
                </span>
                <span className="text-sm">
                  {formatDateTime(ride.completed_at)}
                </span>
              </div>
              {ride.cancelled_at && (
                <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3">
                  <span className="text-sm font-medium text-red-700">
                    Cancelled
                  </span>
                  <span className="text-sm text-red-700">
                    {formatDateTime(ride.cancelled_at)}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
