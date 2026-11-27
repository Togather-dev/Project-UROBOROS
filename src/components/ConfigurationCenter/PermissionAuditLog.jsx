import { useState } from "react";
import { format } from "date-fns";
import PropTypes from "prop-types";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import Loading from "@/components/Loading";
import { cn, formatEventDate, formatEventTime } from "@/lib/utils";
import { usePermissionAuditLogs } from "@/hooks/useRolePermissions";

const PAGE_SIZE = 20;

const capitalise = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const ActivityItem = ({ log }) => {
  const enabled = log.new_value;
  const createdAt = new Date(log.created_at);

  return (
    <li className="flex items-start gap-3 py-3">
      <Icon
        icon={
          enabled ? "mingcute:check-circle-line" : "mingcute:close-circle-line"
        }
        className={cn(
          "mt-0.5 h-5 w-5 shrink-0",
          enabled ? "text-green-600" : "text-red-600"
        )}
      />
      <div className="min-w-0">
        <p className="text-sm text-primary-text">
          <span className="font-semibold">{log.changed_by_name}</span>{" "}
          {enabled ? "enabled" : "disabled"}{" "}
          <span className="font-semibold">{log.permission_name}</span> for{" "}
          <span className="font-semibold">{capitalise(log.role)}</span>
        </p>
        <p className="mt-0.5 text-xs text-gray-500">
          {capitalise(log.module)} ·{" "}
          <time dateTime={createdAt.toISOString()}>
            {`${formatEventDate(createdAt)} ${formatEventTime(
              format(createdAt, "HH:mm:ss")
            )}`}
          </time>
        </p>
      </div>
    </li>
  );
};

ActivityItem.propTypes = {
  log: PropTypes.shape({
    new_value: PropTypes.bool,
    created_at: PropTypes.string.isRequired,
    changed_by_name: PropTypes.string,
    permission_name: PropTypes.string,
    role: PropTypes.string,
    module: PropTypes.string,
  }).isRequired,
};

const PermissionAuditLog = () => {
  const [page, setPage] = useState(0);
  const { data, isLoading, isFetching, error } = usePermissionAuditLogs({
    page,
    pageSize: PAGE_SIZE,
  });

  if (isLoading) return <Loading />;

  if (error) {
    return (
      <div className="rounded-xl border border-danger/30 p-4 text-danger">
        Error loading history: {error.message}
      </div>
    );
  }

  const items = data?.items ?? [];

  if (items.length === 0 && page === 0) {
    return (
      <p className="py-4 text-sm text-gray-500">No permission changes yet.</p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <ul
        className={cn(
          "divide-y divide-accent/10",
          isFetching && "opacity-60"
        )}
      >
        {items.map((log) => (
          <ActivityItem key={log.id} log={log} />
        ))}
      </ul>

      {(page > 0 || data?.hasMore) && (
        <div className="flex items-center justify-end gap-2">
          <span className="mr-2 text-xs text-gray-600">Page {page + 1}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0 || isFetching}
            onClick={() => setPage((current) => Math.max(0, current - 1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!data?.hasMore || isFetching}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default PermissionAuditLog;
