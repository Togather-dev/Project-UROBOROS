import { useState } from "react";
import PropTypes from "prop-types";
import { Icon } from "@iconify/react";
import { Title, Description } from "@/components/Title";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Loading from "@/components/Loading";
import RolePermissionsMatrix from "@/components/ConfigurationCenter/RolePermissionsMatrix";
import PermissionAuditLog from "@/components/ConfigurationCenter/PermissionAuditLog";
import UserRoleManager from "@/components/ConfigurationCenter/UserRoleManager";
import FamilyList from "@/components/Request/Families/FamilyList";
import CategoryList from "@/components/Request/CategoryList";
// Licenses tab imports, hidden for now (see LicensesTab below).
// import LicenseList from "@/components/Request/LicenseList";
// import AddLicenseForm from "@/components/Request/AddLicenseForm";
// import LicensePieChart from "@/components/Request/LicensePieChart";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectLabel,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from "@/components/ui/sheet";
// import { Button } from "@/components/ui/button";
// import { Separator } from "@/components/ui/separator";
import usePermission from "@/hooks/usePermission";
import { useUser } from "@/context/useUser";
import { ROLES } from "@/constants/roles";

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

// Licenses is hidden until the assign flow (SPARKD API) is fixed. To restore,
// uncomment this, its imports above and its TABS entry together.
// // Moved as-is from the old Requests page: a status filter, the add form and a
// // statistics sheet above the license list.
// const LicensesTab = () => {
//   const [status, setStatus] = useState("active");

//   return (
//     <div className="flex flex-col gap-4">
//       <div className="flex w-full flex-col justify-between gap-y-4 md:flex-row">
//         <div className="flex gap-1 md:gap-4">
//           <Select defaultValue={status} onValueChange={setStatus}>
//             <SelectTrigger className="w-[180px]">
//               <SelectValue placeholder="Select a status" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectGroup>
//                 <SelectLabel>Status</SelectLabel>
//                 <SelectItem value="active">Active</SelectItem>
//                 <SelectItem value="inactive">Inactive</SelectItem>
//                 <SelectItem value="pending">Pending</SelectItem>
//               </SelectGroup>
//             </SelectContent>
//           </Select>
//           <Separator orientation="vertical" />
//           <AddLicenseForm status={status} />
//         </div>
//         <Sheet>
//           <SheetTrigger asChild>
//             <div>
//               <Button className="w-auto rounded-xl p-2" variant="outline">
//                 <Icon
//                   className="h-6 w-6 text-accent"
//                   icon="mingcute:chart-pie-2-fill"
//                 />
//               </Button>
//             </div>
//           </SheetTrigger>
//           <SheetContent side="right" className="w-fit border-none">
//             <SheetHeader className="mb-4">
//               <SheetTitle className="font-extrabold text-accent">
//                 License Statistics
//               </SheetTitle>
//               <SheetDescription className="sr-only">
//                 Chart for number of licenses
//               </SheetDescription>
//             </SheetHeader>
//             <div className="flex h-[calc(100vh-100px)] flex-col gap-y-4">
//               <LicensePieChart />
//               <AddLicenseForm status={status} />
//             </div>
//           </SheetContent>
//         </Sheet>
//       </div>
//       <LicenseList status={status} />
//     </div>
//   );
// };

/**
 * Each tab follows a permission key, mirroring the mobile app's
 * Profile › Management rows. Categories and Licenses are web-only and have no
 * key, so they stay admin-only. Keep `CONFIGURATION_PERMISSIONS`
 * (constants/sidebarLinks.js) in step with the keys below.
 */
const TABS = [
  {
    value: "permissions",
    label: "Role Permissions",
    permission: "configuration.manage_permissions",
    Component: RolePermissionsTab,
  },
  {
    value: "users",
    label: "Users",
    permission: "configuration.manage_roles",
    Component: UserRoleManager,
  },
  {
    value: "families",
    label: "Families",
    permission: "administration.view_families",
    Component: FamilyList,
  },
  {
    value: "categories",
    label: "Categories",
    adminOnly: true,
    Component: CategoryList,
  },
  // Licenses is hidden until the assign flow (SPARKD API) is fixed.
//   {
//     value: "licenses",
//     label: "Licenses",
//     adminOnly: true,
//     Component: LicensesTab,
//   },
];

const NoAccess = ({ label }) => (
  <div className="flex flex-col items-center gap-2 rounded-xl border p-8 text-center text-gray-600">
    <Icon icon="mingcute:lock-line" className="h-8 w-8 text-accent" />
    <p>
      You don&apos;t have permission to use {label}. An administrator can grant
      it in Role Permissions.
    </p>
  </div>
);

NoAccess.propTypes = {
  label: PropTypes.string.isRequired,
};

const ConfigurationCenter = () => {
  const { userData } = useUser();
  const { can, isLoading } = usePermission();
  const isAdmin = userData?.role === ROLES.ADMIN;

  const visibleTabs = TABS.filter((item) =>
    item.adminOnly ? isAdmin : can(item.permission)
  );

  const [selected, setSelected] = useState(null);
  // Fall back to the first visible tab until one is picked, or if the picked
  // one stops being visible (e.g. a permission was removed).
  const active =
    visibleTabs.find((item) => item.value === selected) ?? visibleTabs[0];
  const ActiveComponent = active?.Component;

  return (
    <div className="no-scrollbar flex h-full flex-col gap-7 overflow-y-auto">
      <div>
        <Title>Configuration</Title>
        <Description>Manage roles, users, families and app settings.</Description>
      </div>

      {isLoading && <Loading />}

      {!isLoading && !active && <NoAccess label="Configuration" />}

      {!isLoading && active && (
        <>
          <Tabs value={active.value} onValueChange={setSelected}>
            <TabsList>
              {visibleTabs.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <ActiveComponent />
        </>
      )}
    </div>
  );
};

export default ConfigurationCenter;
