import { Card, Text } from "@mantine/core";
import classes from "./card-group.module.css";

export interface CardGroupProps {
  title: React.ReactNode;
  children: React.ReactNode;
}

export function CardGroup({ title, children }: CardGroupProps) {
  return (
    <Card p="lg" radius="lg" className={classes.card}>
      <Text size="xs" fw={700} tt="uppercase" lts="0.06em" c="dimmed" mb="md">
        {title}
      </Text>
      {children}
    </Card>
  );
}
