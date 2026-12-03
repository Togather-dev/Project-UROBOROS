import { describe, it, expect, vi } from "vitest";

vi.mock("@/services/supabaseClient", () => ({
  supabase: { rpc: vi.fn() },
}));

import { sortPermissions } from "@/hooks/useRolePermissions";

const keys = (permissions) => permissions.map((permission) => permission.key);

describe("sortPermissions", () => {
  it("orders administration permissions by the display order, not the key", () => {
    const rows = [
      { key: "administration.manage_feedback" },
      { key: "administration.view_families" },
      { key: "configuration.manage_permissions" },
      { key: "configuration.manage_roles" },
    ];

    expect(keys(sortPermissions(rows))).toEqual([
      "administration.view_families",
      "administration.manage_feedback",
      "configuration.manage_roles",
      "configuration.manage_permissions",
    ]);
  });

  it("orders announcement permissions by the display order", () => {
    const rows = [
      { key: "announcements.create" },
      { key: "announcements.delete" },
      { key: "announcements.moderate_comments" },
      { key: "announcements.update" },
    ];

    expect(keys(sortPermissions(rows))).toEqual([
      "announcements.create",
      "announcements.moderate_comments",
      "announcements.delete",
      "announcements.update",
    ]);
  });

  it("puts unlisted keys after listed ones, alphabetically, without mutating", () => {
    const rows = [
      { key: "announcements.pin" },
      { key: "announcements.archive" },
      { key: "announcements.create" },
    ];

    expect(keys(sortPermissions(rows))).toEqual([
      "announcements.create",
      "announcements.archive",
      "announcements.pin",
    ]);
    expect(keys(rows)[0]).toBe("announcements.pin");
  });
});
