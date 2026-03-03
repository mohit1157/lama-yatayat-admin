"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PricingZone } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MapPin, Pencil, Loader2 } from "lucide-react";

export default function PricingZonesPage() {
  const queryClient = useQueryClient();
  const [editZone, setEditZone] = useState<PricingZone | null>(null);
  const [surchargeValue, setSurchargeValue] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["pricing-zones"],
    queryFn: () => api.get<PricingZone[]>("/api/v1/pricing/zones"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, surcharge }: { id: string; surcharge: number }) =>
      api.put(`/api/v1/admin/pricing/zones/${id}`, { surcharge }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-zones"] });
      setDialogOpen(false);
      setEditZone(null);
      setSurchargeValue("");
    },
  });

  const zones = data?.data || [];

  function openEdit(zone: PricingZone) {
    setEditZone(zone);
    setSurchargeValue(zone.surcharge.toString());
    setDialogOpen(true);
  }

  function handleSave() {
    if (!editZone) return;
    const value = parseFloat(surchargeValue);
    if (isNaN(value) || value < 0) return;
    updateMutation.mutate({ id: editZone.id, surcharge: value });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pricing Zones</h1>
          <p className="text-muted-foreground">
            Manage surge pricing zones.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="py-6">
                <div className="space-y-3">
                  <div className="h-6 w-32 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pricing Zones</h1>
        <p className="text-muted-foreground">
          Manage surge pricing zones and surcharges.
        </p>
      </div>

      {zones.length === 0 ? (
        <Card>
          <CardContent className="flex h-48 items-center justify-center">
            <p className="text-muted-foreground">No pricing zones configured.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((zone) => (
            <Card key={zone.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">{zone.name}</CardTitle>
                  </div>
                  <Badge
                    variant="secondary"
                    className={
                      zone.active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }
                  >
                    {zone.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Surcharge
                  </span>
                  <span className="text-lg font-semibold">
                    ${zone.surcharge.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Radius</span>
                  <span className="text-sm">{zone.radius_meters}m</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => openEdit(zone)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Surcharge
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Surcharge</DialogTitle>
            <DialogDescription>
              Update the surcharge for{" "}
              <span className="font-medium">{editZone?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <label className="text-sm font-medium">Surcharge ($)</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={surchargeValue}
              onChange={(e) => setSurchargeValue(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
