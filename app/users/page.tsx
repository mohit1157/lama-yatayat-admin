"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { User } from "@/lib/types";
import { DataTable, Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const roleColors: Record<string, string> = {
  rider: "bg-blue-100 text-blue-700",
  driver: "bg-purple-100 text-purple-700",
  admin: "bg-gray-900 text-white",
};

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  suspended: "bg-red-100 text-red-700",
  deactivated: "bg-gray-100 text-gray-700",
};

const PAGE_SIZE = 10;

export default function UsersPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: () =>
      api.get<User[]>(
        `/api/v1/admin/users?page=${page}&limit=${PAGE_SIZE}`
      ),
  });

  const users = data?.data || [];
  const total = data?.meta?.total || 0;

  const columns: Column<User>[] = [
    {
      header: "Name",
      accessor: (user) => (
        <span className="font-medium">{user.name}</span>
      ),
    },
    {
      header: "Email",
      accessor: (user) => (
        <span className="text-muted-foreground">{user.email}</span>
      ),
    },
    {
      header: "Phone",
      accessor: (user) => user.phone || "---",
    },
    {
      header: "Role",
      accessor: (user) => (
        <Badge variant="secondary" className={roleColors[user.role] || ""}>
          {user.role}
        </Badge>
      ),
    },
    {
      header: "Status",
      accessor: (user) => (
        <Badge
          variant="secondary"
          className={statusColors[user.status] || ""}
        >
          {user.status}
        </Badge>
      ),
    },
    {
      header: "Joined",
      accessor: (user) => new Date(user.created_at).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground">
          View and manage all platform users.
        </p>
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
              data={users}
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
