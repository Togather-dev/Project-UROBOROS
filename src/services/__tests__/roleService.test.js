import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getMyPermissions,
  getPermissionAuditLogs,
  getRolePermissions,
  updateRolePermissions,
  updateUserRole,
} from "@/services/roleService";

vi.mock("@/services/supabaseClient", () => ({
  supabase: { rpc: vi.fn() },
}));

import { supabase } from "@/services/supabaseClient";

describe("roleService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getRolePermissions calls get_role_permissions with the role", async () => {
    const rows = [{ permission_key: "events.create", is_enabled: true }];
    supabase.rpc.mockResolvedValueOnce({ data: rows, error: null });

    await expect(getRolePermissions("coordinator")).resolves.toEqual(rows);
    expect(supabase.rpc).toHaveBeenCalledWith("get_role_permissions", {
      p_role: "coordinator",
    });
  });

  it("updateRolePermissions sends the change map and returns the count", async () => {
    supabase.rpc.mockResolvedValueOnce({ data: 2, error: null });
    const changes = { "events.create": false, "events.update": true };

    await expect(
      updateRolePermissions({ role: "volunteer", changes })
    ).resolves.toBe(2);
    expect(supabase.rpc).toHaveBeenCalledWith("update_role_permissions", {
      p_role: "volunteer",
      p_changes: changes,
    });
  });

  it("getPermissionAuditLogs over-fetches one row to detect another page", async () => {
    const rows = Array.from({ length: 3 }, (_, i) => ({ id: `log-${i}` }));
    supabase.rpc.mockResolvedValueOnce({ data: rows, error: null });

    const result = await getPermissionAuditLogs({ page: 1, pageSize: 2 });

    expect(supabase.rpc).toHaveBeenCalledWith("get_permission_audit_logs", {
      p_limit: 3,
      p_offset: 2,
    });
    expect(result).toEqual({ items: rows.slice(0, 2), hasMore: true });
  });

  it("getPermissionAuditLogs reports no more pages on a short page", async () => {
    supabase.rpc.mockResolvedValueOnce({ data: [{ id: "a" }], error: null });

    await expect(
      getPermissionAuditLogs({ page: 0, pageSize: 20 })
    ).resolves.toEqual({ items: [{ id: "a" }], hasMore: false });
  });

  it("getMyPermissions returns an empty list when there is no data", async () => {
    supabase.rpc.mockResolvedValueOnce({ data: null, error: null });

    await expect(getMyPermissions()).resolves.toEqual([]);
    expect(supabase.rpc).toHaveBeenCalledWith("get_my_permissions");
  });

  it("updateUserRole maps arguments and returns whether the role changed", async () => {
    supabase.rpc.mockResolvedValueOnce({ data: false, error: null });

    await expect(
      updateUserRole({ userId: "user-1", role: "admin" })
    ).resolves.toBe(false);
    expect(supabase.rpc).toHaveBeenCalledWith("update_user_role", {
      p_user_id: "user-1",
      p_new_role: "admin",
    });
  });

  it("throws the database error message", async () => {
    supabase.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "At least one administrator must remain." },
    });

    await expect(
      updateUserRole({ userId: "user-1", role: "parishioner" })
    ).rejects.toThrow("At least one administrator must remain.");
  });
});
