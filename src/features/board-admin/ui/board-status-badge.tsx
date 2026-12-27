import { Badge } from "@mantine/core";
import { Trans } from "@lingui/react/macro";
import type { BoardStatus } from "@/entities";

const COLOR: Record<BoardStatus, string> = {
  DRAFT: "gray",
  SHARED: "blue",
  APPROVED: "green",
  ARCHIVED: "dimmed",
};

const LABEL: Record<BoardStatus, React.ReactNode> = {
  DRAFT: <Trans>Draft</Trans>,
  SHARED: <Trans>Shared</Trans>,
  APPROVED: <Trans>Approved</Trans>,
  ARCHIVED: <Trans>Archived</Trans>,
};

interface BoardStatusBadgeProps {
  status: BoardStatus;
}

export function BoardStatusBadge({ status }: BoardStatusBadgeProps) {
  return (
    <Badge variant="light" color={COLOR[status] ?? "gray"} size="sm">
      {LABEL[status] ?? status}
    </Badge>
  );
}
