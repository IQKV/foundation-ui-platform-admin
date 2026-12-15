import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Group,
  Paper,
  ScrollArea,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconHistory } from "@tabler/icons-react";
import dayjs from "dayjs";
import { Trans, useLingui } from "@lingui/react/macro";
import type { VenueMetadataChangeRecord } from "@/entities";
import { parseMetadata } from "../model";
import { useVenueMetadataHistory } from "../model";
import accentClasses from "./section-accent.module.css";

const SOURCE_COLORS: Record<string, string> = {
  MANUAL: "blue",
  ENRICHMENT: "teal",
  IMPORT: "grape",
};

/** Render a raw JSON value string back to a short display form. */
function valueText(raw: string | null): string | null {
  if (raw == null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "string" ? parsed : JSON.stringify(parsed);
  } catch {
    return raw;
  }
}

function ChangeRow({ item }: { item: VenueMetadataChangeRecord }) {
  const before = valueText(item.oldValue);
  const after = valueText(item.newValue);
  return (
    <Table.Tr>
      <Table.Td>
        <Text size="xs" ff="monospace">
          {item.fieldGroup ? `${item.fieldGroup}.${item.fieldName}` : item.fieldName}
        </Text>
      </Table.Td>
      <Table.Td>
        <Group gap={6} wrap="nowrap">
          <Text size="xs" c="dimmed" lineClamp={1} style={{ maxWidth: 160 }}>
            {before ?? "—"}
          </Text>
          <Text size="xs" c="dimmed">
            →
          </Text>
          <Text size="xs" lineClamp={1} style={{ maxWidth: 160 }}>
            {after ?? "—"}
          </Text>
        </Group>
      </Table.Td>
      <Table.Td>
        <Badge variant="light" color={SOURCE_COLORS[item.changeSource] ?? "gray"} size="xs">
          {item.changeSource}
        </Badge>
      </Table.Td>
      <Table.Td>
        {item.createdBy ? (
          <Tooltip label={item.createdBy} withArrow>
            <Text size="xs" ff="monospace" c="dimmed">
              {item.createdBy.slice(0, 8)}
            </Text>
          </Tooltip>
        ) : (
          <Text size="xs" c="dimmed">
            —
          </Text>
        )}
      </Table.Td>
      <Table.Td>
        <Text size="xs" c="dimmed">
          {dayjs(item.createdAt).format("MMM D, HH:mm")}
        </Text>
      </Table.Td>
    </Table.Tr>
  );
}

interface VenueMetadataHistoryProps {
  tenantKey: string;
  venueId: string;
  metadata: string | null;
}

/**
 * Collapsed-by-default view of the venue's metadata change history — secondary to the
 * section cards, so it stays out of the way until opened. The history API is per-field,
 * hence one query per field present in the document.
 */
export function VenueMetadataHistory({ tenantKey, venueId, metadata }: VenueMetadataHistoryProps) {
  const { t } = useLingui();
  const [opened, setOpened] = useState(false);

  const fields = useMemo(() => {
    const document = parseMetadata(metadata);
    if (!document) return [];
    return [...new Set(document.items.map((item) => item.field))];
  }, [metadata]);

  const { items, isLoading, isError } = useVenueMetadataHistory({
    tenantKey,
    venueId,
    fields,
    enabled: opened,
  });

  return (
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
            <IconHistory size={14} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text size="md" fw={700}>
              <Trans>Metadata change history</Trans>
            </Text>
            <Text size="xs" c="dimmed">
              <Trans>Append-only log of metadata edits and imports.</Trans>
            </Text>
          </Stack>
        </Group>
        <Group gap={8} wrap="nowrap" style={{ flexShrink: 0 }}>
          {opened && items.length > 0 && (
            <Badge variant="light" color="gray" size="xs">
              {items.length}
            </Badge>
          )}
          <Button
            variant="subtle"
            color="gray"
            size="compact-sm"
            onClick={() => setOpened((current) => !current)}
          >
            {opened ? t`Hide history` : t`Show history`}
          </Button>
        </Group>
      </Group>

      <Collapse expanded={opened}>
        <Divider my="sm" />
        {fields.length === 0 ? (
          <Text size="xs" c="dimmed" fs="italic">
            <Trans>No metadata fields recorded yet.</Trans>
          </Text>
        ) : isLoading ? (
          <Skeleton height={80} radius="sm" />
        ) : isError ? (
          <Text size="xs" c="red">
            <Trans>Could not load the change history.</Trans>
          </Text>
        ) : items.length === 0 ? (
          <Text size="xs" c="dimmed" fs="italic">
            <Trans>No recorded changes for this venue.</Trans>
          </Text>
        ) : (
          <ScrollArea.Autosize mah={280}>
            <Box>
              <Table fz="xs" verticalSpacing={4} horizontalSpacing="sm" highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>
                      <Trans>Field</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Change</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>Source</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>By</Trans>
                    </Table.Th>
                    <Table.Th>
                      <Trans>When</Trans>
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {items.map((item) => (
                    <ChangeRow key={item.id} item={item} />
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
          </ScrollArea.Autosize>
        )}
      </Collapse>
    </Paper>
  );
}
