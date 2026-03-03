"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PromoCode } from "@/lib/types";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";

const PAGE_SIZE = 10;

export default function PromosPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [code, setCode] = useState("");
  const [type, setType] = useState<"fixed" | "percent">("percent");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["promos", page],
    queryFn: () =>
      api.get<PromoCode[]>(
        `/api/v1/admin/pricing/promos?page=${page}&limit=${PAGE_SIZE}`
      ),
  });

  const createMutation = useMutation({
    mutationFn: (body: {
      code: string;
      type: "fixed" | "percent";
      value: number;
      max_uses: number;
      expires_at: string | null;
    }) => api.post("/api/v1/admin/pricing/promos", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promos"] });
      resetForm();
      setDialogOpen(false);
    },
  });

  const promos = data?.data || [];
  const total = data?.meta?.total || 0;

  function resetForm() {
    setCode("");
    setType("percent");
    setValue("");
    setMaxUses("");
    setExpiresAt("");
  }

  function handleCreate() {
    const numValue = parseFloat(value);
    const numMaxUses = parseInt(maxUses, 10);
    if (!code || isNaN(numValue) || isNaN(numMaxUses)) return;

    createMutation.mutate({
      code: code.toUpperCase(),
      type,
      value: numValue,
      max_uses: numMaxUses,
      expires_at: expiresAt || null,
    });
  }

  const columns: Column<PromoCode>[] = [
    {
      header: "Code",
      accessor: (promo) => (
        <span className="font-mono font-medium">{promo.code}</span>
      ),
    },
    {
      header: "Type",
      accessor: (promo) => (
        <Badge variant="outline">
          {promo.type === "percent" ? "Percent" : "Fixed"}
        </Badge>
      ),
    },
    {
      header: "Value",
      accessor: (promo) =>
        promo.type === "percent"
          ? `${promo.value}%`
          : `$${promo.value.toFixed(2)}`,
    },
    {
      header: "Max Uses",
      accessor: "max_uses",
    },
    {
      header: "Used",
      accessor: "used_count",
    },
    {
      header: "Active",
      accessor: (promo) => (
        <Badge
          variant="secondary"
          className={
            promo.active
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-500"
          }
        >
          {promo.active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      header: "Expires",
      accessor: (promo) =>
        promo.expires_at
          ? new Date(promo.expires_at).toLocaleDateString()
          : "Never",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Promo Codes</h1>
          <p className="text-muted-foreground">
            Create and manage promotional codes.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" />
              Create Promo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Promo Code</DialogTitle>
              <DialogDescription>
                Add a new promotional code for riders.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Code</label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="SUMMER2024"
                  className="uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type</label>
                  <Select
                    value={type}
                    onValueChange={(val) => setType(val as "fixed" | "percent")}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percent">Percent</SelectItem>
                      <SelectItem value="fixed">Fixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Value {type === "percent" ? "(%)" : "($)"}
                  </label>
                  <Input
                    type="number"
                    step={type === "percent" ? "1" : "0.01"}
                    min="0"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={type === "percent" ? "20" : "5.00"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Uses</label>
                  <Input
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    placeholder="100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Expires At (optional)
                  </label>
                  <Input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  resetForm();
                  setDialogOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
              data={promos}
              total={total}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
