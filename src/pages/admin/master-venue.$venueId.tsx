import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Container,
  Text,
  Stack,
  Group,
  Box,
  Paper,
  Skeleton,
  Alert,
  Badge,
  Button,
  ActionIcon,
  Tooltip,
  Tabs,
  SimpleGrid,
  Image,
  Divider,
  Anchor,
  RingProgress,
  ScrollArea,
  Center,
  ThemeIcon,
  Collapse,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconRefresh,
  IconEdit,
  IconTrash,
  IconBuildingStore,
  IconMapPin,
  IconPhoto,
  IconPaperclip,
  IconExternalLink,
  IconAdjustments,
  IconCheck,
  IconAlertTriangle,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { Trans, useLingui } from "@lingui/react/macro";
import { PageTitle } from "@/shared/lib/page-title";
import { catalogApi } from "@/shared/api";
import type { MasterVenue, MasterVenueAsset } from "@/entities";
import { PageHeader } from "@/shared/ui";
import {
  DeleteMasterVenueModal,
  EditMasterVenueModal,
  VenueMetadataSections,
} from "@/features/master-venue-admin";
import { TestSelectors } from "@/shared/lib/test-selectors";
import classes from "./master-venue.$venueId.module.css";
import accentClasses from "@/features/master-venue-admin/ui/section-accent.module.css";

export const Route = createFileRoute("/admin/master-venue/$venueId")({
  component: MasterVenueDetailPage,
});

// ─── Confidence ring ──────────────────────────────────────────────────────────

function ConfidenceRing({
  value,
  isLoading,
  "data-testid": testId,
}: {
  value: number | null;
  isLoading: boolean;
  "data-testid"?: string;
}) {
  if (isLoading) return <Skeleton circle height={52} />;
  if (value === null)
    return (
      <Text size="sm" c="dimmed">
        —
      </Text>
    );
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? "green" : pct >= 50 ? "orange" : "red";
  return (
    <RingProgress
      size={52}
      thickness={5}
      roundCaps
      sections={[{ value: pct, color }]}
      data-testid={testId}
      label={
        <Center>
          <Text size="xs" fw={700} c={color} lh={1}>
            {pct}%
          </Text>
        </Center>
      }
    />
  );
}

// ─── Section card — mirrors SectionCard from mockup ──────────────────────────
// Read-only; shows: title + completeness indicator + field chips

interface InfoSectionCardProps {
  title: React.ReactNode;
  icon: React.ReactNode;
  /** Number of populated fields out of total — shown as completeness badge. */
  filled?: number;
  total?: number;
  isLoading?: boolean;
  children: React.ReactNode;
}

function InfoSectionCard({
  title,
  icon,
  filled,
  total,
  isLoading,
  children,
}: InfoSectionCardProps) {
  const allFilled = filled != null && total != null && filled === total && total > 0;
  return (
    <Paper
      withBorder
      radius="md"
      p="lg"
      shadow="sm"
      classNames={{ root: accentClasses.sectionCard }}
    >
      <Group justify="space-between" align="flex-start" mb="sm">
        <Group gap={8}>
          <ThemeIcon size={28} radius="sm" variant="light" color="blue">
            {icon}
          </ThemeIcon>
          <Text size="md" fw={700}>
            {title}
          </Text>
        </Group>
        {filled != null && total != null && total > 0 && (
          <Badge
            variant="light"
            color={allFilled ? "teal" : "gray"}
            size="xs"
            leftSection={
              allFilled ? (
                <IconCheck size={10} style={{ marginTop: 1 }} />
              ) : (
                <IconAlertTriangle size={10} style={{ marginTop: 1 }} />
              )
            }
          >
            {filled}/{total}
          </Badge>
        )}
      </Group>
      <Divider mb="sm" />
      {isLoading ? (
        <Stack gap={8}>
          {[75, 55, 65, 45].map((w, i) => (
            <Skeleton key={i} height={13} width={`${w}%`} radius="sm" />
          ))}
        </Stack>
      ) : (
        children
      )}
    </Paper>
  );
}

// ─── Field chip — mirrors FieldSummaryChip from mockup ───────────────────────

function FieldChip({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  const empty = value == null || value === "";
  return (
    <Group gap={4} wrap="nowrap" className={classes.fieldChip}>
      <Text size="sm" c="dimmed" className={classes.fieldChipLabel}>
        {label}:
      </Text>
      {empty ? (
        <Text size="sm" c="dimmed" fs="italic">
          —
        </Text>
      ) : (
        <Text size="sm" className={classes.fieldChipValue}>
          {value}
        </Text>
      )}
    </Group>
  );
}

// ─── Pretty metadata viewer ───────────────────────────────────────────────────

function MetadataViewer({ raw }: { raw: string | null }) {
  if (!raw) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        <Trans>No metadata.</Trans>
      </Text>
    );
  }
  let formatted = raw;
  try {
    formatted = JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    /* show as-is */
  }
  return (
    <ScrollArea.Autosize mah={340}>
      <Box component="pre" className={classes.metadataPre}>
        {formatted}
      </Box>
    </ScrollArea.Autosize>
  );
}

// ─── Photos tab ───────────────────────────────────────────────────────────────

function PhotosTab({ photos, isLoading }: { photos: MasterVenueAsset[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="sm">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height={130} radius="sm" />
        ))}
      </SimpleGrid>
    );
  }
  if (photos.length === 0) {
    return (
      <Paper withBorder p="xl" radius="md" className={classes.emptyPhotos}>
        <Stack align="center" gap="sm">
          <IconPhoto size={40} color="var(--mantine-color-gray-4)" />
          <Text size="sm" c="dimmed">
            <Trans>No photos for this venue.</Trans>
          </Text>
        </Stack>
      </Paper>
    );
  }
  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="sm">
      {photos.map((photo, i) => (
        <Box key={photo.id} className={classes.photoItem}>
          {photo.sourceUrl ? (
            <Image
              src={photo.sourceUrl}
              alt={photo.label ?? photo.fileName ?? ""}
              w="100%"
              h={130}
              style={{
                objectFit: "cover",
                display: "block",
                borderRadius: "var(--mantine-radius-sm)",
              }}
            />
          ) : (
            <Group
              justify="center"
              align="center"
              className={classes.photoPlaceholder}
              style={{ height: 130 }}
            >
              <IconPhoto size={24} color="var(--mantine-color-gray-4)" />
            </Group>
          )}
          {/* display order overlay — mirrors ExtractionStatusDot position */}
          <Box style={{ position: "absolute", top: 6, right: 6 }}>
            <Badge
              variant="filled"
              color="dark"
              size="xs"
              radius="sm"
              className={classes.photoBadge}
            >
              #{i + 1}
            </Badge>
          </Box>
          {photo.label && (
            <Text size="xs" c="dimmed" lineClamp={1} mt={4}>
              {photo.label}
            </Text>
          )}
        </Box>
      ))}
    </SimpleGrid>
  );
}

// ─── Assets tab ───────────────────────────────────────────────────────────────

function AssetsTab({ assets, isLoading }: { assets: MasterVenueAsset[]; isLoading: boolean }) {
  const { t } = useLingui();
  if (isLoading) return <Skeleton height={200} radius="md" />;
  if (assets.length === 0) {
    return (
      <Paper withBorder p="xl" radius="md" className={classes.emptyAssets}>
        <Stack align="center" gap="sm">
          <IconPaperclip size={40} color="var(--mantine-color-gray-4)" />
          <Text size="sm" c="dimmed">{t`No assets for this venue.`}</Text>
        </Stack>
      </Paper>
    );
  }
  return (
    <Stack gap={6}>
      {assets.map((asset) => (
        <Paper
          key={asset.id}
          withBorder
          p="sm"
          radius="md"
          classNames={{ root: accentClasses.assetRow }}
        >
          <Group justify="space-between" wrap="nowrap">
            <Group gap="sm" wrap="nowrap" className={classes.assetInfo}>
              <ThemeIcon
                size={32}
                radius="sm"
                variant="light"
                color="gray"
                className={classes.assetIcon}
              >
                <IconPaperclip size={16} />
              </ThemeIcon>
              <Stack gap={0} style={{ minWidth: 0 }}>
                <Text size="sm" fw={500} lineClamp={1}>
                  {asset.label ?? asset.fileName ?? asset.id}
                </Text>
                <Text size="xs" c="dimmed">
                  {asset.assetType}
                  {asset.contentType ? ` · ${asset.contentType}` : ""}
                  {asset.sizeBytes != null ? ` · ${Math.round(asset.sizeBytes / 1024)} KB` : ""}
                </Text>
              </Stack>
            </Group>
            {asset.provider && (
              <Badge variant="dot" color="gray" size="xs" className={classes.assetBadge}>
                {asset.provider}
              </Badge>
            )}
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const SHOW_ASSETS_TAB = false;

function MasterVenueDetailPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { venueId } = Route.useParams();

  const [editOpened, { open: openEdit, close: closeEdit }] = useDisclosure(false);
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  const [advancedOpened, { toggle: toggleAdvanced }] = useDisclosure(false);
  const [deletedVenue, setDeletedVenue] = useState<MasterVenue | null>(null);

  const {
    data: venue,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin", "master-venue", venueId],
    queryFn: () => catalogApi.getMasterVenue(venueId),
  });

  const { data: assetsData, isLoading: assetsLoading } = useQuery({
    queryKey: ["admin", "master-venue", venueId, "assets"],
    queryFn: () => catalogApi.listMasterVenueAssets(venueId),
  });

  const { data: photosData, isLoading: photosLoading } = useQuery({
    queryKey: ["admin", "master-venue", venueId, "photos"],
    queryFn: () => catalogApi.listMasterVenuePhotos(venueId),
  });

  const assets = assetsData?.items ?? [];
  const photos = photosData?.items ?? [];

  const hasPhoto = Boolean(venue?.primaryPhotoUrl);

  const mapUrl =
    venue?.locationLat && venue?.locationLng
      ? `https://maps.google.com/?q=${venue.locationLat},${venue.locationLng}`
      : null;

  const handleDeleteSuccess = () => void navigate({ to: "/admin/master-venue" });

  // Completeness counts for section cards
  const locationFilled = [venue?.address, venue?.city, venue?.locationLat].filter(Boolean).length;
  const curationFilled = [venue?.source, venue?.confidence].filter((v) => v != null).length;

  if (isError) {
    return (
      <Container size="xl" py={0}>
        <PageTitle segments={[t`Master Venue`, t`Venue`]} />
        <Alert
          icon={<IconAlertCircle size={16} />}
          title={<Trans>Failed to load the master venue</Trans>}
          color="red"
          variant="light"
          mt="md"
        >
          <Trans>The venue could not be found or the API is unavailable.</Trans>
          <Group mt="sm">
            <Button
              variant="light"
              color="red"
              size="xs"
              data-testid={TestSelectors.BUTTON.MASTER_VENUE_DETAIL_ERROR_RETRY}
              onClick={() => void refetch()}
            >
              <Trans>Retry</Trans>
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="xs"
              onClick={() => void navigate({ to: "/admin/master-venue" })}
            >
              <Trans>Back to list</Trans>
            </Button>
          </Group>
        </Alert>
      </Container>
    );
  }

  return (
    <Container size="xl" py={0}>
      <PageTitle
        segments={[
          t`Master Venue`,
          venue ? [venue.name, venue.city].filter(Boolean).join(", ") : t`Venue`,
        ]}
      />
      <PageHeader
        title={<Trans>Master Venue</Trans>}
        breadcrumbs={[
          { label: <Trans>Home</Trans>, to: "/admin/" },
          { label: <Trans>Catalog</Trans> },
          { label: <Trans>Master Venue</Trans>, to: "/admin/master-venue" },
          { label: venue ? [venue.name, venue.city].filter(Boolean).join(", ") : t`Venue` },
        ]}
        toolbar={
          <Group gap="xs">
            <Tooltip label={t`Back to search`} withArrow>
              <ActionIcon
                data-testid={TestSelectors.BUTTON.MASTER_VENUE_DETAIL_BACK}
                variant="subtle"
                color="gray"
                size="sm"
                aria-label={t`Back to search`}
                onClick={() => void navigate({ to: "/admin/master-venue" })}
              >
                <IconArrowLeft size={15} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={t`Refresh`} withArrow>
              <ActionIcon
                data-testid={TestSelectors.BUTTON.MASTER_VENUE_DETAIL_REFRESH}
                variant="subtle"
                color="gray"
                size="sm"
                onClick={() => void refetch()}
                loading={isFetching}
              >
                <IconRefresh size={15} />
              </ActionIcon>
            </Tooltip>
            <Button
              variant="light"
              size="sm"
              leftSection={<IconEdit size={15} />}
              disabled={!venue}
              data-testid={TestSelectors.BUTTON.MASTER_VENUE_DETAIL_EDIT}
              onClick={openEdit}
            >
              <Trans>Edit</Trans>
            </Button>
            <Button
              variant="light"
              color="red"
              size="sm"
              leftSection={<IconTrash size={15} />}
              disabled={!venue}
              data-testid={TestSelectors.BUTTON.MASTER_VENUE_DETAIL_DELETE}
              onClick={() => {
                setDeletedVenue(venue ?? null);
                openDelete();
              }}
            >
              <Trans>Delete</Trans>
            </Button>
          </Group>
        }
      />

      <Stack gap="md">
        {/* ── Hero — mirrors VenueProfileHeader ───────────────────────── */}
        <Box className={classes.heroCard} data-testid={TestSelectors.MASTER_VENUE_DETAIL_HERO_CARD}>
          {/* photo / placeholder — 300px, mirrors the mockup exactly */}
          <Box
            className={`${classes.heroBanner} ${!hasPhoto ? classes.heroBannerPlaceholder : ""}`}
            style={
              hasPhoto
                ? { background: `url(${venue!.primaryPhotoUrl}) center/cover no-repeat` }
                : undefined
            }
          >
            {isLoading && <Skeleton height={300} radius={0} />}

            {!isLoading && !hasPhoto && (
              <Group justify="center" align="center" className={classes.heroPlaceholderIcon}>
                <IconBuildingStore size={96} color="var(--mantine-color-gray-7)" />
              </Group>
            )}

            {/* gradient overlay — mirrors the mockup gradient */}
            {!isLoading && (
              <Box
                className={classes.heroOverlay}
                style={{
                  background: hasPhoto
                    ? "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 50%, transparent 100%)"
                    : "linear-gradient(to top, rgba(0,0,0,0.08) 0%, transparent 60%)",
                }}
              />
            )}

            {/* title block pinned bottom-left — mirrors mockup */}
            {!isLoading && (
              <Box className={classes.heroTitleBlock}>
                <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
                  <Stack gap={6}>
                    {/* source badge — mirrors VenueStageBadge position */}
                    <Box>
                      <Badge
                        variant="filled"
                        color="dark"
                        size="sm"
                        tt="uppercase"
                        className={hasPhoto ? classes.heroBadgePhoto : classes.heroBadgePlain}
                        data-testid={TestSelectors.MASTER_VENUE_DETAIL_SOURCE}
                      >
                        {venue?.source ?? "—"}
                      </Badge>
                    </Box>

                    <Text
                      fw={800}
                      className={`${classes.heroName} ${hasPhoto ? classes.heroNamePhoto : classes.heroNamePlain}`}
                      data-testid={TestSelectors.MASTER_VENUE_DETAIL_NAME}
                    >
                      {venue?.name}
                    </Text>

                    {venue?.address && (
                      <Group gap={5} wrap="nowrap">
                        <IconMapPin
                          size={13}
                          color={
                            hasPhoto ? "rgba(255,255,255,0.75)" : "var(--mantine-color-gray-6)"
                          }
                        />
                        <Text
                          size="sm"
                          className={hasPhoto ? classes.heroAddress : classes.heroAddressPlain}
                          data-testid={TestSelectors.MASTER_VENUE_DETAIL_CITY}
                        >
                          {[venue.address, venue.city].filter(Boolean).join(", ")}
                        </Text>
                      </Group>
                    )}
                  </Stack>

                  {/* confidence chip — mirrors google_rating chip position */}
                  {venue?.confidence != null && (
                    <Paper
                      px="sm"
                      py={6}
                      radius="md"
                      className={
                        hasPhoto ? classes.confidenceChipPhoto : classes.confidenceChipPlain
                      }
                    >
                      <Group gap={8} wrap="nowrap">
                        <ConfidenceRing
                          value={venue.confidence}
                          isLoading={false}
                          data-testid={TestSelectors.MASTER_VENUE_DETAIL_CONFIDENCE}
                        />
                        <Stack gap={0}>
                          <Text
                            size="xs"
                            fw={600}
                            className={hasPhoto ? classes.confidenceLabelPhoto : undefined}
                          >
                            <Trans>Confidence</Trans>
                          </Text>
                          <Text
                            size="xs"
                            className={hasPhoto ? classes.confidenceValuePhoto : undefined}
                            c={hasPhoto ? undefined : "dimmed"}
                          >
                            {venue.confidence.toFixed(4)}
                          </Text>
                        </Stack>
                      </Group>
                    </Paper>
                  )}
                </Group>
              </Box>
            )}
          </Box>

          {/* soft gradient rim — replaces the hard border on the hero edge */}
          <Box aria-hidden className={classes.heroRim} />
        </Box>

        {/* ── Tabs — mirrors VenueProfileWidget tab structure ─────────── */}
        <Tabs defaultValue="details" keepMounted={false}>
          <Tabs.List classNames={{ list: classes.tabsList }}>
            <Tabs.Tab
              value="details"
              leftSection={<IconAdjustments size={20} />}
              classNames={{ tab: classes.tab }}
            >
              <Trans>Details</Trans>{" "}
            </Tabs.Tab>
            <Tabs.Tab
              value="photos"
              data-testid={TestSelectors.TAB.MASTER_VENUE_PHOTOS}
              leftSection={<IconPhoto size={20} />}
              classNames={{ tab: classes.tab }}
              rightSection={
                !photosLoading && photos.length > 0 ? (
                  <Badge size="xl" variant="filled" color="blue" circle>
                    {photos.length}
                  </Badge>
                ) : undefined
              }
            >
              <Trans>Photos</Trans>
            </Tabs.Tab>
            {SHOW_ASSETS_TAB && (
              <Tabs.Tab
                value="assets"
                data-testid={TestSelectors.TAB.MASTER_VENUE_ASSETS}
                leftSection={<IconPaperclip size={20} />}
                classNames={{ tab: classes.tab }}
                rightSection={
                  !assetsLoading && assets.length > 0 ? (
                    <Badge size="xl" variant="filled" color="blue" circle>
                      {assets.length}
                    </Badge>
                  ) : undefined
                }
              >
                <Trans>Assets</Trans>
              </Tabs.Tab>
            )}
          </Tabs.List>

          {/* ── Details tab — mirrors DetailsTab section cards ─────────── */}
          <Tabs.Panel value="details" data-testid={TestSelectors.TAB.MASTER_VENUE_OVERVIEW}>
            <Stack gap="xs" pt="sm">
              {/* "LOCATION" section divider — mirrors the tab-group Divider label */}
              <Divider
                label={
                  <Text
                    size="xs"
                    fw={700}
                    tt="uppercase"
                    c="dimmed"
                    style={{ letterSpacing: "0.07em" }}
                  >
                    <Trans>Location</Trans>
                  </Text>
                }
                labelPosition="left"
                my="sm"
              />

              {/* Location section card */}
              <InfoSectionCard
                title={<Trans>Address & coordinates</Trans>}
                icon={<IconMapPin size={14} />}
                filled={locationFilled}
                total={3}
                isLoading={isLoading}
              >
                <Stack gap={6}>
                  <FieldChip label={<Trans>Address</Trans>} value={venue?.address} />
                  <FieldChip label={<Trans>City</Trans>} value={venue?.city} />
                  <FieldChip
                    label={<Trans>Coordinates</Trans>}
                    value={
                      venue?.locationLat && venue?.locationLng ? (
                        <Group gap={6} wrap="nowrap">
                          <Text size="sm">
                            {String(venue.locationLat)}, {String(venue.locationLng)}
                          </Text>
                          {mapUrl && (
                            <Anchor
                              href={mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="sm"
                            >
                              <Group gap={3} wrap="nowrap">
                                <IconExternalLink size={11} />
                                <Trans>Maps</Trans>
                              </Group>
                            </Anchor>
                          )}
                        </Group>
                      ) : null
                    }
                  />
                </Stack>
              </InfoSectionCard>

              {/* "CURATION" section divider */}
              <Divider
                label={
                  <Text
                    size="xs"
                    fw={700}
                    tt="uppercase"
                    c="dimmed"
                    style={{ letterSpacing: "0.07em" }}
                  >
                    <Trans>Curation</Trans>
                  </Text>
                }
                labelPosition="left"
                my="sm"
              />

              {/* Curation section card */}
              <InfoSectionCard
                title={<Trans>Ingestion & quality</Trans>}
                icon={<IconAdjustments size={14} />}
                filled={curationFilled}
                total={2}
                isLoading={isLoading}
              >
                <Stack gap={6}>
                  <FieldChip label={<Trans>Source</Trans>} value={venue?.source} />
                  <FieldChip
                    label={<Trans>Confidence</Trans>}
                    value={venue?.confidence != null ? venue.confidence.toFixed(4) : null}
                  />
                  <FieldChip
                    label={<Trans>Created</Trans>}
                    value={
                      venue?.createdAt ? dayjs(venue.createdAt).format("MMM D, YYYY HH:mm") : null
                    }
                  />
                  <FieldChip
                    label={<Trans>Updated</Trans>}
                    value={
                      venue?.updatedAt ? dayjs(venue.updatedAt).format("MMM D, YYYY HH:mm") : null
                    }
                  />
                </Stack>
              </InfoSectionCard>

              {/* "METADATA" section divider */}
              <Divider
                label={
                  <Text
                    size="xs"
                    fw={700}
                    tt="uppercase"
                    c="dimmed"
                    style={{ letterSpacing: "0.07em" }}
                  >
                    <Trans>Metadata</Trans>
                  </Text>
                }
                labelPosition="left"
                my="sm"
              />

              {/* Metadata section cards — mirrors SectionCard pattern from the mockup */}
              <VenueMetadataSections
                venueId={venueId}
                metadata={venue?.metadata ?? null}
                isLoading={isLoading}
              />

              {/* Advanced: raw JSON document */}
              <Paper
                withBorder
                radius="md"
                p="lg"
                shadow="sm"
                classNames={{ root: accentClasses.sectionCard }}
              >
                <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md">
                  <Group gap={8}>
                    <ThemeIcon size={28} radius="sm" variant="light" color="gray">
                      <IconPaperclip size={14} />
                    </ThemeIcon>
                    <Stack gap={0}>
                      <Text size="md" fw={700}>
                        <Trans>Raw JSON document</Trans>
                      </Text>
                      <Text size="xs" c="dimmed">
                        <Trans>Managed by the ingestion worker — edit with care.</Trans>
                      </Text>
                    </Stack>
                  </Group>
                  <Button
                    variant="subtle"
                    color="gray"
                    size="compact-sm"
                    style={{ flexShrink: 0 }}
                    onClick={toggleAdvanced}
                  >
                    {advancedOpened ? t`Hide raw JSON` : t`Show raw JSON`}
                  </Button>
                </Group>
                <Collapse expanded={advancedOpened}>
                  <Divider my="sm" />
                  {isLoading ? (
                    <Skeleton height={120} radius="sm" />
                  ) : (
                    <MetadataViewer raw={venue?.metadata ?? null} />
                  )}
                </Collapse>
              </Paper>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="photos" pt="sm">
            <PhotosTab photos={photos} isLoading={photosLoading} />
          </Tabs.Panel>

          {SHOW_ASSETS_TAB && (
            <Tabs.Panel value="assets" pt="sm">
              <AssetsTab assets={assets} isLoading={assetsLoading} />
            </Tabs.Panel>
          )}
        </Tabs>
      </Stack>

      <EditMasterVenueModal venue={venue ?? null} opened={editOpened} onClose={closeEdit} />
      <DeleteMasterVenueModal
        venue={deletedVenue}
        opened={deleteOpened}
        onClose={closeDelete}
        onDeleted={handleDeleteSuccess}
      />
    </Container>
  );
}
