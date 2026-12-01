import { Modal, Stack, Group, Text, ScrollArea, Paper, Loader, Alert, Badge } from "@mantine/core";
import { IconAlertCircle, IconRobot } from "@tabler/icons-react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import { useAdminMessages } from "../model";
import { ModelBadge } from "./model-badge";
import type { ChatSession, ChatMessage } from "../api/ai-chat-sessions-api";
import classes from "./session-messages-modal.module.css";

// ─── Markdown renderer (mirrors tenant app message-bubble) ────────────────────

function MarkdownContent({ content }: { content: string }) {
  const components: Components = {
    p: ({ children }) => <p className={classes.mdParagraph}>{children}</p>,
    code: ({ children, className }) => {
      const isBlock = (className ?? "").includes("language-");
      if (isBlock) {
        return (
          <pre className={classes.mdPre}>
            <code>{children}</code>
          </pre>
        );
      }
      return <code className={classes.mdInlineCode}>{children}</code>;
    },
    strong: ({ children }) => <strong className={classes.mdStrong}>{children}</strong>,
    ul: ({ children }) => <ul className={classes.mdList}>{children}</ul>,
    ol: ({ children }) => <ol className={classes.mdList}>{children}</ol>,
    li: ({ children }) => <li className={classes.mdListItem}>{children}</li>,
    h1: ({ children }) => <p className={classes.mdH1}>{children}</p>,
    h2: ({ children }) => <p className={classes.mdH2}>{children}</p>,
    h3: ({ children }) => <p className={classes.mdH3}>{children}</p>,
    blockquote: ({ children }) => (
      <blockquote className={classes.mdBlockquote}>{children}</blockquote>
    ),
    hr: () => <hr className={classes.mdHr} />,
  };

  return (
    <div className={classes.markdownRoot}>
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  );
}

// ─── Single message bubble ─────────────────────────────────────────────────────

function MessageBubble({ message }: { message: ChatMessage }) {
  const timeStr = new Date(message.createdAt).toLocaleTimeString();

  if (message.role === "SYSTEM") {
    return (
      <Text size="xs" c="dimmed" ta="center" py="xs">
        {message.content}
      </Text>
    );
  }

  if (message.role === "USER") {
    return (
      <Group justify="flex-end">
        <Paper bg="blue.6" c="white" p="md" radius="md" maw="75%" className={classes.userBubble}>
          <Text size="sm" className={classes.preWrapText}>
            {message.content}
          </Text>
          <Text size="xs" c="white" opacity={0.7} ta="right" mt={4}>
            {timeStr}
          </Text>
        </Paper>
      </Group>
    );
  }

  // ASSISTANT — full markdown
  return (
    <Group justify="flex-start" align="flex-start">
      <Paper
        bg="var(--mantine-color-default-hover)"
        p="xs"
        radius="xl"
        className={classes.assistantAvatar}
      >
        <IconRobot size={16} />
      </Paper>
      <Paper
        bg="var(--mantine-color-default-hover)"
        p="md"
        radius="md"
        maw="75%"
        className={classes.assistantBubble}
      >
        <MarkdownContent content={message.content} />
        <Text size="xs" c="dimmed" mt={6}>
          {timeStr}
        </Text>
      </Paper>
    </Group>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────────

interface SessionMessagesModalProps {
  session: ChatSession | null;
  onClose: () => void;
}

export function SessionMessagesModal({ session, onClose }: SessionMessagesModalProps) {
  const { data, isLoading, isError } = useAdminMessages(session?.id ?? null);

  return (
    <Modal
      opened={!!session}
      onClose={onClose}
      title={
        <Group gap="sm">
          <Text fw={600} size="sm">
            {session?.title ?? "Untitled session"}
          </Text>
          {session && <ModelBadge model={session.model} />}
        </Group>
      }
      size="xl"
      classNames={{ body: classes.modalBody }}
    >
      {session && (
        <Stack gap={0}>
          {/* Session meta */}
          <Group px="md" py="xs" gap="lg" className={classes.metaHeader}>
            <Text size="xs" c="dimmed">
              User:{" "}
              <Text
                component="a"
                href={`/admin/users/${session.userId}`}
                size="xs"
                c="blue"
                className={classes.userLink}
                title={session.userId}
              >
                {session.userId.substring(0, 8)}…
              </Text>
            </Text>
            <Text size="xs" c="dimmed">
              Created: {new Date(session.createdAt).toLocaleString()}
            </Text>
            <Text size="xs" c="dimmed">
              Updated: {new Date(session.updatedAt).toLocaleString()}
            </Text>
          </Group>

          {/* Messages */}
          <ScrollArea h={500} px="md" py="sm">
            {isLoading && (
              <Group justify="center" py="xl">
                <Loader size="sm" />
                <Text size="sm" c="dimmed">
                  Loading messages…
                </Text>
              </Group>
            )}

            {isError && (
              <Alert icon={<IconAlertCircle size={16} />} color="red" variant="light" m="md">
                Failed to load messages.
              </Alert>
            )}

            {data && data.items.length === 0 && (
              <Text c="dimmed" size="sm" ta="center" py="xl">
                No messages in this session.
              </Text>
            )}

            <Stack gap="xs" py="xs">
              {data?.items.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </Stack>
          </ScrollArea>

          {/* Footer */}
          {data && (
            <Group px="md" py="xs" justify="flex-end" className={classes.footer}>
              <Badge variant="light" color="gray" size="sm">
                {data.totalElements} message{data.totalElements !== 1 ? "s" : ""}
              </Badge>
            </Group>
          )}
        </Stack>
      )}
    </Modal>
  );
}
