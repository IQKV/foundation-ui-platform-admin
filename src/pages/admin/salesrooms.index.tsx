import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Container,
  Stack,
  Group,
  Button,
  Select,
  Paper,
  Text,
  Badge,
  Alert,
  Skeleton,
  ActionIcon,
  Tooltip,
  Table,
  Pagination,
  ThemeIcon,
  Center,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import {
  IconPlus,
  IconTrash,
  IconEye,
  IconAlertCircle,
  IconBuilding,
  IconLayoutBoard,
  IconRefresh,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { Trans, useLingui } from "@lingui/react/macro";
import { PageTitle } from "@/shared/lib/page-title";
import { useModalState } from "@/shared/lib/use-modal-state";
import { iamApi, salesroomApi } from "@/shared/api";
import type { Board } from "@/entities";
import { PageHeader } from "@/shared/ui";
import { CreateBoardModal, DeleteBoardModal, BoardStatusBadge } from "@/features/board-admin";
import { TestSelectors } from "@/shared/lib/test-selectors";

export const Route = createFileRoute("/admin/salesrooms/")({
  component: AdminSalesroomBoardsPage,
});

const PAGE_SIZE = 20;

function SkeletonRow() {
  return (
    <Table.Tr>
      {[40, 15, 12, 18, 14, 10].map((w, i) => (
        <Table.Td key={i}>
          <Skeleton height={14} width={`${w}%`} radius="sm" />
        </Table.Td>
      ))}
    </Table.Tr>
  );
}

function EmptyState({ isSearching }: { isSearching: boolean }) {
  return (
    <Center py={48}>
      <Stack align="center" gap="sm">
        <ThemeIcon size={48} radius="xl" variant="light" color="gray">
          <IconLayoutBoard size={26} />
        </ThemeIcon>
        <Text size="sm" c="dimmed">
          {isSearching ? (
            <Trans>No boards match the current filter.</Trans>
          ) : (
            <Trans>No boards yet. Create the first one.</Trans>
          )}
        </Text>
      </Stack>
    </Center>
  );
}

function AdminSalesroomBoardsPage() {
  const { t } = useLingui();
  const statusOptions = [
    { value: "", label: t`All statuses` },
    { value: "DRAFT", label: t`Draft` },
    { value: "SHARED", label: t`Shared` },
    { value: "APPROVED", label: t`Approved` },
    { value: "ARCHIVED", label: t`Archived` },
  ];
  const navigate = useNavigate();

  const [tenantKey, setTenantKey] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);

  const [createOpened, { open: openCreate, close: closeCreate }] = useDisclosure(false);
  const deleteModal = useModalState<Board>();

  const offset = (page - 1) * PAGE_SIZE;

  const { data: tenantsData, isLoading: tenantsLoading } = useQuery({
    queryKey: ["admin", "tenants", "all"],
    queryFn: () => iamApi.listTenants({ size: 200, sortBy: "name", sortDir: "asc" }),
  });

  const tenantOptions =
    tenantsData?.content.map((tenant) => ({
      value: tenant.tenantKey,
      label: `${tenant.name} (${tenant.tenantKey})`,
    })) ?? [];

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["admin", "salesroom-boards", tenantKey, statusFilter, page],
    queryFn: () =>
      salesroomApi.listBoards(tenantKey!, {
        status: statusFilter || undefined,
        limit: PAGE_SIZE,
        offset,
      }),
    enabled: !!tenantKey,
  });

  const boards = data?.items ?? [];
  const totalElements = data?.totalElements ?? 0;
  const totalPages = Math.ceil(totalElements / PAGE_SIZE);

  const handleTenantChange = (value: string | null) => {
    setTenantKey(value);
    setPage(1);
    setStatusFilter("");
  };

  const handleView = (board: Board) => {
    void navigate({
      to: "/admin/salesrooms/$tenantKey/$boardId",
      params: { tenantKey: tenantKey!, boardId: board.id },
    });
  };

  return (
    <Container size="xl" py={0}>
      <PageTitle segments={[t`Salesroom Boards`]} />
      <PageHeader
        title={<Trans>Salesroom Boards</Trans>}
        breadcrumbs={[
          { label: <Trans>Home</Trans>, to: "/admin/" },
          { label: <Trans>Salesroom</Trans> },
          { label: <Trans>Boards</Trans> },
        ]}
        toolbar={
          <Group gap="sm">
            <Button
              leftSection={<IconPlus size={14} />}
              size="sm"
              disabled={!tenantKey}
              onClick={openCreate}
              data-testid={TestSelectors.BUTTON.SALESROOM_BOARDS_CREATE}
            >
              <Trans>New board</Trans>
            </Button>
            <Tooltip label={t`Refresh`}>
              <ActionIcon
                variant="default"
                size="sm"
                loading={isFetching}
                onClick={() => void refetch()}
                disabled={!tenantKey}
                data-testid={TestSelectors.BUTTON.SALESROOM_BOARDS_REFRESH}
              >
                <IconRefresh size={14} />
              </ActionIcon>
            </Tooltip>
          </Group>
        }
      />

      <Stack gap="md">
        {/* ─── Tenant selector ─────────────────────────────────────────── */}
        <Paper p="md" withBorder={false} style={{ background: "var(--mantine-color-gray-0)" }}>
          <Group align="flex-end" gap="sm">
            <Select
              label={
                <Group gap={4}>
                  <IconBuilding size={14} />
                  <Text size="sm" fw={500}>
                    <Trans>Organization</Trans>
                  </Text>
                </Group>
              }
              placeholder={t`Select a tenant to view its boards`}
              data={tenantOptions}
              value={tenantKey}
              onChange={handleTenantChange}
              searchable
              clearable
              disabled={tenantsLoading}
              style={{ minWidth: 320 }}
              data-testid={TestSelectors.SELECT.SALESROOM_BOARDS_TENANT}
            />
            {tenantKey && (
              <Select
                label={
                  <Text size="sm" fw={500}>
                    <Trans>Status</Trans>
                  </Text>
                }
                data={statusOptions}
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v ?? "");
                  setPage(1);
                }}
                style={{ minWidth: 160 }}
                data-testid={TestSelectors.SELECT.SALESROOM_BOARDS_STATUS_FILTER}
              />
            )}
            {tenantKey && !isLoading && totalElements > 0 && (
              <Badge
                variant="light"
                color="gray"
                size="sm"
                radius="sm"
                data-testid={TestSelectors.BADGE.SALESROOM_BOARDS_TOTAL_COUNT}
              >
                {totalElements}
              </Badge>
            )}
            {!tenantKey && (
              <Text size="sm" c="dimmed" pb={6}>
                <Trans>Select an organization to manage its boards.</Trans>
              </Text>
            )}
          </Group>
        </Paper>

        {isError && tenantKey && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            title={<Trans>Failed to load boards</Trans>}
            color="red"
            variant="light"
          >
            <Trans>Could not fetch boards from the API.</Trans>{" "}
            <Button variant="subtle" color="red" size="xs" onClick={() => void refetch()}>
              <Trans>Retry</Trans>
            </Button>
          </Alert>
        )}

        {tenantKey && (
          <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
            <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>
                    <Trans>Title</Trans>
                  </Table.Th>
                  <Table.Th>
                    <Trans>Status</Trans>
                  </Table.Th>
                  <Table.Th>
                    <Trans>Slug</Trans>
                  </Table.Th>
                  <Table.Th>
                    <Trans>Created by</Trans>
                  </Table.Th>
                  <Table.Th>
                    <Trans>Updated</Trans>
                  </Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                ) : boards.length === 0 ? (
                  <Table.Tr>
                    <Table.Td colSpan={6} p={0}>
                      <EmptyState isSearching={!!statusFilter} />
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  boards.map((board) => (
                    <Table.Tr
                      key={board.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => handleView(board)}
                    >
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {board.title}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <BoardStatusBadge status={board.status} />
                      </Table.Td>
                      <Table.Td>
                        <Text size="xs" c="dimmed" ff="monospace">
                          {board.slug}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="xs" c="dimmed" ff="monospace">
                          {board.createdBy.slice(0, 8)}…
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="xs" c="dimmed">
                          {dayjs(board.updatedAt).format("DD MMM YYYY")}
                        </Text>
                      </Table.Td>
                      <Table.Td onClick={(e) => e.stopPropagation()}>
                        <Group gap={4} wrap="nowrap" justify="flex-end">
                          <Tooltip label={t`View board`}>
                            <ActionIcon
                              variant="subtle"
                              size="sm"
                              onClick={() => handleView(board)}
                              data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_VIEW(board.id)}
                            >
                              <IconEye size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label={t`Delete board`}>
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              size="sm"
                              onClick={() => deleteModal.open(board)}
                              data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DELETE(board.id)}
                            >
                              <IconTrash size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))
                )}
              </Table.Tbody>
            </Table>
          </Paper>
        )}

        {totalPages > 1 && (
          <Group justify="center">
            <Pagination total={totalPages} value={page} onChange={setPage} size="sm" />
          </Group>
        )}
      </Stack>

      {tenantKey && (
        <CreateBoardModal tenantKey={tenantKey} opened={createOpened} onClose={closeCreate} />
      )}

      {tenantKey && (
        <DeleteBoardModal
          tenantKey={tenantKey}
          board={deleteModal.item}
          opened={deleteModal.opened}
          onClose={deleteModal.close}
        />
      )}
    </Container>
  );
}
