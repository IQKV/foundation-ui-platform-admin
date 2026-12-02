import { Paper } from "@mantine/core";
import classes from "./sub-card.module.css";

export interface SubCardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export function SubCard({ children, style }: SubCardProps) {
  return (
    <Paper p="lg" radius="md" className={classes.card} style={style}>
      {children}
    </Paper>
  );
}
