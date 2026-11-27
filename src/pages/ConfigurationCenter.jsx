import { useState } from "react";
import PropTypes from "prop-types";
import { Icon } from "@iconify/react";
import { Title, Description } from "@/components/Title";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Loading from "@/components/Loading";
import RolePermissionsMatrix from "@/components/ConfigurationCenter/RolePermissionsMatrix";
import PermissionAuditLog from "@/components/ConfigurationCenter/PermissionAuditLog";
import UserRoleManager from "@/components/ConfigurationCenter/UserRoleManager";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import usePermission from "@/hooks/usePermission";

// History is passed as the matrix footer so the sticky save bar stays pinned
// while scrolling through it too.
const RolePermissionsTab = () => (
  <RolePermissionsMatrix
    footer={
      <Accordion type="single" collapsible className="mt-2">
        <AccordionItem value="audit">
          <AccordionTrigger className="px-2">
            <div className="flex items-center gap-2">
              <Icon icon="mingcute:history-line" className="h-5 w-5" />
              <div className="text-left">
                <p className="font-semibold">History</p>
                <p className="text-xs font-normal text-gray-500">
                  Recent permission changes
                </p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pr-4">
            <PermissionAuditLog />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    }
  />
);

const TABS = [
  {
    value: "permissions",
    label: "Role Permissions",
    permission: "configuration.manage_permissions",
    Component: RolePermissionsTab,
  },
  {
    value: "users",
    label: "User Roles",
    permission: "configuration.manage_roles",
    Component: UserRoleManager,
  },
];

const NoAccess = ({ label }) => (
  <div className="flex flex-col items-center gap-2 rounded-xl border p-8 text-center text-gray-600">
    <Icon icon="mingcute:lock-line" className="h-8 w-8 text-accent" />
    <p>
      You don&apos;t have permission to use {label}. Another administrator can
      grant it in Role Permissions.
    </p>
  </div>
);

NoAccess.propTypes = {
  label: PropTypes.string.isRequired,
};

const ConfigurationCenter = () => {
  const [tab, setTab] = useState(TABS[0].value);
  const { can, isLoading } = usePermission();

  const active = TABS.find((item) => item.value === tab);
  const ActiveComponent = active.Component;

  return (
    <div className="no-scrollbar flex h-full flex-col gap-7 overflow-y-auto">
      <div>
        <Title>Configuration</Title>
        <Description>
          Manage what each role can do and who has which role.
        </Description>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading && <Loading />}
      {!isLoading && !can(active.permission) && (
        <NoAccess label={active.label} />
      )}
      {!isLoading && can(active.permission) && <ActiveComponent />}
    </div>
  );
};

export default ConfigurationCenter;
