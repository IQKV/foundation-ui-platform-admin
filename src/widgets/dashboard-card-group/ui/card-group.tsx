import { Card, Text } from "@mantine/core";
import classes from "./card-group.module.css";

export interface CardGroupProps {
  title: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function CardGroup({ title, footer, children }: CardGroupProps) {
  return (
    <Card p={0} radius="lg" className={classes.card}>
      <Card.Section className={classes.header}>
        <Text size="xs" fw={700} tt="uppercase" lts="0.06em" c="dimmed" px="md">
          {title}
        </Text>
      </Card.Section>
      <div className={classes.body}>{children}</div>
      {footer ? <Card.Section className={classes.footer}>{footer}</Card.Section> : null}
    </Card>
  );
}
