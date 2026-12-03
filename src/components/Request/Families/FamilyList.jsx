import PropTypes from "prop-types";
import useInterObserver from "@/hooks/useInterObserver";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchFamilies } from "@/services/familyService";
import Loading from "@/components/Loading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Search } from "@/assets/icons/icons";

const PAGE_SIZE = 10;

const fullName = (member) =>
  `${member.first_name ?? ""} ${member.last_name ?? ""}`.trim();

/** "Santos Family", from the first parent; falls back to any member. */
const familyTitle = (parents, children) => {
  const lastName = (parents[0] ?? children[0])?.last_name?.trim();
  return lastName ? `${lastName} Family` : "Family";
};

const MemberTable = ({ members, showContact }) => (
  <Table>
    <TableHeader className="bg-primary">
      <TableRow>
        <TableHead className="w-[20rem]">Name</TableHead>
        {showContact && <TableHead>Contact</TableHead>}
      </TableRow>
    </TableHeader>
    <TableBody>
      {members.length === 0 && (
        <TableRow>
          <TableCell colSpan={showContact ? 2 : 1} className="text-center">
            No data found.
          </TableCell>
        </TableRow>
      )}
      {members.map((member, i) => (
        <TableRow
          key={member.id}
          className={cn(i % 2 !== 0 ? "bg-primary bg-opacity-35" : "bg-white")}
        >
          <TableCell className="text-nowrap rounded-l-lg py-2 capitalize md:p-4">
            {fullName(member)}
          </TableCell>
          {showContact && (
            <TableCell className="text-nowrap rounded-r-lg py-1 md:p-4">
              {member.mobile_number ?? "—"}
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

MemberTable.propTypes = {
  members: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      first_name: PropTypes.string,
      last_name: PropTypes.string,
      mobile_number: PropTypes.string,
    })
  ).isRequired,
  showContact: PropTypes.bool,
};

/**
 * Configuration › Families: a read-only directory of every family in the
 * caller's scope. Data comes from `get_family_members` (same RPC as the mobile
 * app), which requires `administration.view_families`. Members are edited only
 * by their own household, so there are no add/edit actions here.
 */
const FamilyList = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    error,
  } = useInfiniteQuery({
    queryKey: ["family-directory", debouncedSearch],
    queryFn: ({ pageParam }) =>
      fetchFamilies({
        page: pageParam,
        pageSize: PAGE_SIZE,
        search: debouncedSearch,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.has_next_page ? lastPage.page + 1 : undefined,
  });

  const { ref } = useInterObserver(fetchNextPage);

  if (error) {
    return <div>Error loading families: {error.message}</div>;
  }

  const families = data?.pages?.flatMap((page) => page?.data ?? []) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-start md:w-[30rem]">
        <div className="relative w-8/12">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 transform text-2xl text-accent" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-none pl-12"
            placeholder="Search family"
          />
        </div>
      </div>

      {isLoading && <Loading />}

      {!isLoading && families.length === 0 && (
        <p className="py-8 text-center text-gray-500">No families found.</p>
      )}

      {families.map((family) => {
        const parents = family.members.filter((m) => m.type === "Parent");
        const children = family.members.filter((m) => m.type === "Child");

        return (
          <Card key={family.family_id} className="p-2">
            <CardHeader className="p-2">
              <CardTitle className="font-montserrat font-bold capitalize text-accent">
                {familyTitle(parents, children)}
              </CardTitle>
              <CardDescription className="sr-only">
                Family Details
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 p-1">
              <h3 className="text-xl font-semibold text-accent">
                Parent(s)/ Guardian(s)
              </h3>
              <MemberTable members={parents} showContact />

              <h3 className="text-xl font-semibold text-accent">Children</h3>
              <MemberTable members={children} />
            </CardContent>
          </Card>
        );
      })}

      {isFetchingNextPage && <Loading />}

      {/* Trigger for infinite scroll */}
      {hasNextPage && <div ref={ref}></div>}
    </div>
  );
};

export default FamilyList;
