import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Container,
  Stack,
  Group,
  Button,
  Text,
  Badge,
  Alert,
  Skeleton,
  ActionIcon,
  Tooltip,
  Paper,
  Tabs,
  Table,
  Divider,
  SimpleGrid,
  Center,
  Switch,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useForm } from "@mantine/form";
import { useQuery } from "@tanstack/react-query";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconRefresh,
  IconTrash,
  IconEdit,
  IconPlus,
  IconUsers,
  IconLayoutBoard,
  IconListCheck,
  IconStar,
  IconDeviceFloppy,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { Trans, useLingui } from "@lingui/react/macro";
import { PageTitle } from "@/shared/lib/page-title";
import { useModalState } from "@/shared/lib/use-modal-state";
import { salesroomApi } from "@/shared/api";
import type { BoardVenue, Participant, PlanItem } from "@/entities";
import { PageHeader } from "@/shared/ui";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import {
  BoardStatusBadge,
  BoardFields,
  DeleteBoardModal,
  CreateParticipantModal,
  EditParticipantModal,
  DeleteParticipantModal,
  CreatePlanItemModal,
  EditPlanItemModal,
  DeletePlanItemModal,
  AddBoardVenueModal,
  EditBoardVenueModal,
  RemoveBoardVenueModal,
  SelectionUpsertModal,
  buildBoardSchema,
  toBoardFormValues,
  emptyBoardFormValues,
  usePatchBoard,
} from "@/features/board-admin";
import type { BoardFormValues } from "@/features/board-admin";

export const Route = createFileRoute("/admin/salesrooms/$tenantKey/$boardId")({
  component: SalesroomBoardDetailPage,
});

// ─── Selection state badge ────────────────────────────────────────────────────

const SELECTION_COLOR: Record<string, string> = {
  FAVOURITE: "pink",
  MAYBE: "yellow",
  REJECTED: "red",
  CHOSEN: "green",
};

function SelectionStateBadge({ state }: { state: string }) {
  return (
    <Badge variant="light" color={SELECTION_COLOR[state] ?? "gray"} size="sm">
      {state}
    </Badge>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyTabState({ message }: { message: React.ReactNode }) {
  return (
    <Center py={40}>
      <Text size="sm" c="dimmed">
        {message}
      </Text>
    </Center>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

function SalesroomBoardDetailPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { tenantKey, boardId } = Route.useParams();

  // ── Board query ──────────────────────────────────────────────────────────────
  const {
    data: board,
    isLoading: boardLoading,
    isError: boardError,
    refetch: refetchBoard,
  } = useQuery({
    queryKey: ["admin", "salesroom-board", tenantKey, boardId],
    queryFn: () => salesroomApi.getBoard(tenantKey, boardId),
  });

  // ── Board form (Overview tab) ─────────────────────────────────────────────
  const form = useForm<BoardFormValues>({
    initialValues: emptyBoardFormValues(),
    validate: (values) => validateWithZod(buildBoardSchema(), values),
  });

  useEffect(() => {
    if (board) form.setValues(toBoardFormValues(board));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  const isLocked = board?.status === "APPROVED" || board?.status === "ARCHIVED";

  const patchMutation = usePatchBoard(tenantKey, boardId);

  // ── Related data queries ─────────────────────────────────────────────────
  const {
    data: venuesData,
    isLoading: venuesLoading,
    refetch: refetchVenues,
  } = useQuery({
    queryKey: ["admin", "salesroom-venues", tenantKey, boardId],
    queryFn: () => salesroomApi.listBoardVenues(tenantKey, boardId),
    enabled: !!board,
  });

  const {
    data: participantsData,
    isLoading: participantsLoading,
    refetch: refetchParticipants,
  } = useQuery({
    queryKey: ["admin", "salesroom-participants", tenantKey, boardId],
    queryFn: () => salesroomApi.listParticipants(tenantKey, boardId),
    enabled: !!board,
  });

  const {
    data: planData,
    isLoading: planLoading,
    refetch: refetchPlan,
  } = useQuery({
    queryKey: ["admin", "salesroom-plan", tenantKey, boardId],
    queryFn: () => salesroomApi.listPlanItems(tenantKey, boardId),
    enabled: !!board,
  });

  const {
    data: selectionsData,
    isLoading: selectionsLoading,
    refetch: refetchSelections,
  } = useQuery({
    queryKey: ["admin", "salesroom-selections", tenantKey, boardId],
    queryFn: () => salesroomApi.listSelections(tenantKey, boardId),
    enabled: !!board,
  });

  const boardVenues = venuesData?.items ?? [];
  const participants = participantsData?.items ?? [];
  const planItems = planData?.items ?? [];
  const selections = selectionsData?.items ?? [];

  // ── Modal state ────────────────────────────────────────────────────────────
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);

  const [addVenueOpened, { open: openAddVenue, close: closeAddVenue }] = useDisclosure(false);
  const editVenueModal = useModalState<BoardVenue>();
  const removeVenueModal = useModalState<BoardVenue>();

  const [addParticipantOpened, { open: openAddParticipant, close: closeAddParticipant }] =
    useDisclosure(false);
  const editParticipantModal = useModalState<Participant>();
  const deleteParticipantModal = useModalState<Participant>();

  const [addPlanItemOpened, { open: openAddPlanItem, close: closeAddPlanItem }] =
    useDisclosure(false);
  const editPlanItemModal = useModalState<PlanItem>();
  const deletePlanItemModal = useModalState<PlanItem>();

  const [selectionOpened, { open: openSelection, close: closeSelection }] = useDisclosure(false);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const participantById = (id: string) => participants.find((p) => p.id === id);
  const venueById = (id: string) => boardVenues.find((v) => v.id === id);

  const handleBack = () => {
    void navigate({ to: "/admin/salesrooms" });
  };

  const handleDeleteSuccess = () => {
    void navigate({ to: "/admin/salesrooms" });
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Container size="xl" py={0}>
      <PageTitle segments={[board?.title ?? t`Board`, t`Salesroom`]} />
      <PageHeader
        title={
          boardLoading ? (
            <Skeleton height={22} width={220} radius="sm" />
          ) : (
            <Group gap="sm">
              {board?.title}
              <BoardStatusBadge status={board!.status} />
            </Group>
          )
        }
        breadcrumbs={[
          { label: <Trans>Home</Trans>, to: "/admin/" },
          { label: <Trans>Salesroom</Trans> },
          { label: <Trans>Boards</Trans>, to: "/admin/salesrooms" },
          { label: board?.title ?? "…" },
        ]}
        toolbar={
          <Group gap="sm">
            <Button
              variant="default"
              size="sm"
              leftSection={<IconArrowLeft size={14} />}
              onClick={handleBack}
              data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DETAIL_BACK}
            >
              <Trans>Back</Trans>
            </Button>
            <Tooltip label={t`Refresh`}>
              <ActionIcon
                variant="default"
                size="sm"
                onClick={() => {
                  void refetchBoard();
                  void refetchVenues();
                  void refetchParticipants();
                  void refetchPlan();
                  void refetchSelections();
                }}
                data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DETAIL_REFRESH}
              >
                <IconRefresh size={14} />
              </ActionIcon>
            </Tooltip>
            <Button
              color="red"
              variant="light"
              size="sm"
              leftSection={<IconTrash size={14} />}
              onClick={openDelete}
              disabled={boardLoading || boardError}
              data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DETAIL_DELETE}
            >
              <Trans>Delete</Trans>
            </Button>
          </Group>
        }
      />

      {boardError && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          color="red"
          variant="light"
          title={<Trans>Failed to load board</Trans>}
          mb="md"
        >
          <Trans>Could not fetch the board.</Trans>{" "}
          <Button variant="subtle" color="red" size="xs" onClick={() => void refetchBoard()}>
            <Trans>Retry</Trans>
          </Button>
        </Alert>
      )}

      <Tabs defaultValue="overview" keepMounted={false}>
        <Tabs.List mb="md">
          <Tabs.Tab value="overview" leftSection={<IconLayoutBoard size={14} />}>
            <Trans>Overview</Trans>
          </Tabs.Tab>
          <Tabs.Tab
            value="venues"
            leftSection={<IconStar size={14} />}
            rightSection={
              boardVenues.length > 0 ? (
                <Badge size="xs" variant="light">
                  {boardVenues.length}
                </Badge>
              ) : undefined
            }
          >
            <Trans>Venues</Trans>
          </Tabs.Tab>
          <Tabs.Tab
            value="participants"
            leftSection={<IconUsers size={14} />}
            rightSection={
              participants.length > 0 ? (
                <Badge size="xs" variant="light">
                  {participants.length}
                </Badge>
              ) : undefined
            }
          >
            <Trans>Participants</Trans>
          </Tabs.Tab>
          <Tabs.Tab
            value="plan"
            leftSection={<IconListCheck size={14} />}
            rightSection={
              planItems.length > 0 ? (
                <Badge size="xs" variant="light">
                  {planItems.length}
                </Badge>
              ) : undefined
            }
          >
            <Trans>Plan</Trans>
          </Tabs.Tab>
          <Tabs.Tab
            value="selections"
            leftSection={<IconStar size={14} />}
            rightSection={
              selections.length > 0 ? (
                <Badge size="xs" variant="light">
                  {selections.length}
                </Badge>
              ) : undefined
            }
          >
            <Trans>Selections</Trans>
          </Tabs.Tab>
        </Tabs.List>

        {/* ── Overview ──────────────────────────────────────────────────── */}
        <Tabs.Panel value="overview">
          <Stack gap="md">
            {isLocked && (
              <Alert icon={<IconAlertCircle size={16} />} color="yellow" variant="light">
                <Trans>This board is {board?.status.toLowerCase()} and cannot be edited.</Trans>
              </Alert>
            )}

            <Paper withBorder radius="md" p="lg">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text size="sm" fw={600}>
                    <Trans>Board details</Trans>
                  </Text>
                  <Text size="xs" c="dimmed">
                    <Trans>Updated {dayjs(board?.updatedAt).format("DD MMM YYYY HH:mm")}</Trans>
                  </Text>
                </Group>
                <Divider />
                {boardLoading ? (
                  <Stack gap="sm">
                    {[80, 60, 55, 50].map((w, i) => (
                      <Skeleton key={i} height={36} width={`${w}%`} radius="sm" />
                    ))}
                  </Stack>
                ) : (
                  <BoardFields form={form} />
                )}
                <Group justify="flex-end">
                  <Button
                    leftSection={<IconDeviceFloppy size={14} />}
                    loading={patchMutation.isPending}
                    disabled={boardLoading || isLocked}
                    onClick={() => form.onSubmit((values) => patchMutation.mutate(values))()}
                    data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DETAIL_SAVE}
                  >
                    <Trans>Save changes</Trans>
                  </Button>
                </Group>
              </Stack>
            </Paper>

            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <Paper withBorder radius="md" p="md">
                <Stack gap={6}>
                  <Text size="xs" fw={600} tt="uppercase" c="dimmed">
                    <Trans>Identifiers</Trans>
                  </Text>
                  <Divider />
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>ID:</Trans>
                    </Text>
                    <Text size="xs" ff="monospace">
                      {board?.id ?? "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Slug:</Trans>
                    </Text>
                    <Text size="xs" ff="monospace">
                      {board?.slug ?? "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Share token:</Trans>
                    </Text>
                    <Text size="xs" ff="monospace">
                      {board?.shareToken ?? "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Created by:</Trans>
                    </Text>
                    <Text size="xs" ff="monospace">
                      {board?.createdBy ?? "—"}
                    </Text>
                  </Group>
                </Stack>
              </Paper>
              <Paper withBorder radius="md" p="md">
                <Stack gap={6}>
                  <Text size="xs" fw={600} tt="uppercase" c="dimmed">
                    <Trans>Timeline</Trans>
                  </Text>
                  <Divider />
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Created:</Trans>
                    </Text>
                    <Text size="xs">
                      {board ? dayjs(board.createdAt).format("DD MMM YYYY HH:mm") : "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Updated:</Trans>
                    </Text>
                    <Text size="xs">
                      {board ? dayjs(board.updatedAt).format("DD MMM YYYY HH:mm") : "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Shared:</Trans>
                    </Text>
                    <Text size="xs">
                      {board?.sharedAt ? dayjs(board.sharedAt).format("DD MMM YYYY HH:mm") : "—"}
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Text size="xs" c="dimmed">
                      <Trans>Approved:</Trans>
                    </Text>
                    <Text size="xs">
                      {board?.approvedAt
                        ? dayjs(board.approvedAt).format("DD MMM YYYY HH:mm")
                        : "—"}
                    </Text>
                  </Group>
                </Stack>
              </Paper>
            </SimpleGrid>
          </Stack>
        </Tabs.Panel>

        {/* ── Venues ────────────────────────────────────────────────────── */}
        <Tabs.Panel value="venues">
          <Stack gap="md">
            <Group justify="flex-end">
              <Button
                leftSection={<IconPlus size={14} />}
                size="sm"
                disabled={isLocked}
                onClick={openAddVenue}
                data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_ADD}
              >
                <Trans>Add venue</Trans>
              </Button>
            </Group>
            <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
              <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>
                      <Trans>Position</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Venue ID</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Annotation</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Added</Trans>
                    </Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {venuesLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <Table.Tr key={i}>
                        {[8, 30, 40, 15, 8].map((w, j) => (
                          <Table.Td key={j}>
                            <Skeleton height={14} width={`${w}%`} radius="sm" />
                          </Table.Td>
                        ))}
                      </Table.Tr>
                    ))
                  ) : boardVenues.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={5} p={0}>
                        <EmptyTabState message={<Trans>No venues on this board yet.</Trans>} />
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    boardVenues.map((bv) => (
                      <Table.Tr key={bv.id}>
                        <Table.Td>
                          <Badge variant="outline" size="sm" color="gray">
                            {bv.position}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" ff="monospace">
                            {bv.venueId ?? "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" lineClamp={1}>
                            {bv.annotation ?? (
                              <Text size="xs" c="dimmed" component="span">
                                —
                              </Text>
                            )}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="dimmed">
                            {dayjs(bv.createdAt).format("DD MMM YYYY")}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="nowrap" justify="flex-end">
                            <Tooltip label={t`Edit`}>
                              <ActionIcon
                                variant="subtle"
                                size="sm"
                                onClick={() => editVenueModal.open(bv)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_EDIT(bv.id)}
                              >
                                <IconEdit size={14} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label={t`Remove`}>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                size="sm"
                                disabled={isLocked}
                                onClick={() => removeVenueModal.open(bv)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_REMOVE(bv.id)}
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
          </Stack>
        </Tabs.Panel>

        {/* ── Participants ──────────────────────────────────────────────── */}
        <Tabs.Panel value="participants">
          <Stack gap="md">
            <Group justify="flex-end">
              <Button
                leftSection={<IconPlus size={14} />}
                size="sm"
                onClick={openAddParticipant}
                data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_ADD}
              >
                <Trans>Add participant</Trans>
              </Button>
            </Group>
            <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
              <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>
                      <Trans>Name</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Email</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Role</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Email gate</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Opened</Trans>
                    </Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {participantsLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <Table.Tr key={i}>
                        {[25, 30, 15, 10, 15, 8].map((w, j) => (
                          <Table.Td key={j}>
                            <Skeleton height={14} width={`${w}%`} radius="sm" />
                          </Table.Td>
                        ))}
                      </Table.Tr>
                    ))
                  ) : participants.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={6} p={0}>
                        <EmptyTabState
                          message={<Trans>No participants on this board yet.</Trans>}
                        />
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    participants.map((p) => (
                      <Table.Tr key={p.id}>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {p.name}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{p.email}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">
                            {p.role ?? "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Switch
                            size="xs"
                            checked={p.emailGate}
                            readOnly
                            aria-label={t`Email gate`}
                          />
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="dimmed">
                            {p.openedAt ? dayjs(p.openedAt).format("DD MMM YYYY HH:mm") : "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="nowrap" justify="flex-end">
                            <Tooltip label={t`Edit`}>
                              <ActionIcon
                                variant="subtle"
                                size="sm"
                                onClick={() => editParticipantModal.open(p)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_EDIT(p.id)}
                              >
                                <IconEdit size={14} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label={t`Remove`}>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                size="sm"
                                onClick={() => deleteParticipantModal.open(p)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_DELETE(
                                  p.id,
                                )}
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
          </Stack>
        </Tabs.Panel>

        {/* ── Plan ──────────────────────────────────────────────────────── */}
        <Tabs.Panel value="plan">
          <Stack gap="md">
            <Group justify="flex-end">
              <Button
                leftSection={<IconPlus size={14} />}
                size="sm"
                onClick={openAddPlanItem}
                data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_ADD}
              >
                <Trans>Add item</Trans>
              </Button>
            </Group>
            <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
              <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>
                      <Trans>Pos</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Title</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Owner side</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Due date</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Done</Trans>
                    </Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {planLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <Table.Tr key={i}>
                        {[8, 35, 15, 15, 8, 8].map((w, j) => (
                          <Table.Td key={j}>
                            <Skeleton height={14} width={`${w}%`} radius="sm" />
                          </Table.Td>
                        ))}
                      </Table.Tr>
                    ))
                  ) : planItems.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={6} p={0}>
                        <EmptyTabState message={<Trans>No plan items yet.</Trans>} />
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    planItems.map((item) => (
                      <Table.Tr key={item.id}>
                        <Table.Td>
                          <Text size="xs" c="dimmed">
                            {item.position}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{item.title}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" color="gray" size="sm">
                            {item.ownerSide}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="dimmed">
                            {item.dueDate ?? "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Switch size="xs" checked={item.done} readOnly aria-label={t`Done`} />
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="nowrap" justify="flex-end">
                            <Tooltip label={t`Edit`}>
                              <ActionIcon
                                variant="subtle"
                                size="sm"
                                onClick={() => editPlanItemModal.open(item)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_EDIT(item.id)}
                              >
                                <IconEdit size={14} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label={t`Delete`}>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                size="sm"
                                onClick={() => deletePlanItemModal.open(item)}
                                data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_DELETE(
                                  item.id,
                                )}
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
          </Stack>
        </Tabs.Panel>

        {/* ── Selections ────────────────────────────────────────────────── */}
        <Tabs.Panel value="selections">
          <Stack gap="md">
            <Group justify="flex-end">
              <Button
                leftSection={<IconPlus size={14} />}
                size="sm"
                disabled={boardVenues.length === 0 || participants.length === 0}
                onClick={openSelection}
                data-testid={TestSelectors.BUTTON.SALESROOM_SELECTION_UPSERT}
              >
                <Trans>Record selection</Trans>
              </Button>
            </Group>
            <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
              <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>
                      <Trans>Participant</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Board venue</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>State</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Updated</Trans>
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectionsLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <Table.Tr key={i}>
                        {[25, 25, 15, 20].map((w, j) => (
                          <Table.Td key={j}>
                            <Skeleton height={14} width={`${w}%`} radius="sm" />
                          </Table.Td>
                        ))}
                      </Table.Tr>
                    ))
                  ) : selections.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={4} p={0}>
                        <EmptyTabState message={<Trans>No selections recorded yet.</Trans>} />
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    selections.map((sel) => {
                      const participant = participantById(sel.participantId);
                      const venue = venueById(sel.boardVenueId);
                      return (
                        <Table.Tr key={sel.id}>
                          <Table.Td>
                            <Stack gap={0}>
                              <Text size="sm">
                                {participant?.name ?? sel.participantId.slice(0, 8) + "…"}
                              </Text>
                              {participant && (
                                <Text size="xs" c="dimmed">
                                  {participant.email}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td>
                            <Text size="xs" ff="monospace">
                              {venue ? `pos ${venue.position}` : sel.boardVenueId.slice(0, 8) + "…"}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <SelectionStateBadge state={sel.state} />
                          </Table.Td>
                          <Table.Td>
                            <Text size="xs" c="dimmed">
                              {dayjs(sel.updatedAt).format("DD MMM YYYY HH:mm")}
                            </Text>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })
                  )}
                </Table.Tbody>
              </Table>
            </Paper>
          </Stack>
        </Tabs.Panel>
      </Tabs>

      {/* ── Modals ─────────────────────────────────────────────────────── */}
      <DeleteBoardModal
        tenantKey={tenantKey}
        board={board ?? null}
        opened={deleteOpened}
        onClose={closeDelete}
        onDeleted={handleDeleteSuccess}
      />

      <AddBoardVenueModal
        tenantKey={tenantKey}
        boardId={boardId}
        opened={addVenueOpened}
        onClose={closeAddVenue}
      />
      <EditBoardVenueModal
        tenantKey={tenantKey}
        boardId={boardId}
        boardVenue={editVenueModal.item}
        opened={editVenueModal.opened}
        onClose={editVenueModal.close}
      />
      <RemoveBoardVenueModal
        tenantKey={tenantKey}
        boardId={boardId}
        boardVenue={removeVenueModal.item}
        opened={removeVenueModal.opened}
        onClose={removeVenueModal.close}
      />

      <CreateParticipantModal
        tenantKey={tenantKey}
        boardId={boardId}
        opened={addParticipantOpened}
        onClose={closeAddParticipant}
      />
      <EditParticipantModal
        tenantKey={tenantKey}
        boardId={boardId}
        participant={editParticipantModal.item}
        opened={editParticipantModal.opened}
        onClose={editParticipantModal.close}
      />
      <DeleteParticipantModal
        tenantKey={tenantKey}
        boardId={boardId}
        participant={deleteParticipantModal.item}
        opened={deleteParticipantModal.opened}
        onClose={deleteParticipantModal.close}
      />

      <CreatePlanItemModal
        tenantKey={tenantKey}
        boardId={boardId}
        opened={addPlanItemOpened}
        onClose={closeAddPlanItem}
      />
      <EditPlanItemModal
        tenantKey={tenantKey}
        boardId={boardId}
        item={editPlanItemModal.item}
        opened={editPlanItemModal.opened}
        onClose={editPlanItemModal.close}
      />
      <DeletePlanItemModal
        tenantKey={tenantKey}
        boardId={boardId}
        item={deletePlanItemModal.item}
        opened={deletePlanItemModal.opened}
        onClose={deletePlanItemModal.close}
      />

      <SelectionUpsertModal
        tenantKey={tenantKey}
        boardId={boardId}
        boardVenues={boardVenues}
        participants={participants}
        opened={selectionOpened}
        onClose={closeSelection}
      />
    </Container>
  );
}
