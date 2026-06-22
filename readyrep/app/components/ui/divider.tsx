import React from "react";
import styles from "../../../styles/divider.module.css"
import { cn } from "@/lib/utils";

interface VerticalDividerProps {
  height?: string;
  color?: string;
  thickness?: string;
  margin?: string;
  opacity?: number;
  style?: React.CSSProperties;
  className?: string;
}

const VerticalDivider: React.FC<VerticalDividerProps> = ({
  height = "40px",
  color = "#e0e0e0",
  thickness = "1px",
  margin = "0 16px",
  opacity = 0.1,
  style = {},
  className = "",
}) => {
  const dynamicStyle: React.CSSProperties = {
    height,
    margin,
    opacity,
    borderLeft: `${thickness} solid ${color}`,
    ...style,
  };

  return (
    <div
      className={cn(styles.divider, className)}
      style={dynamicStyle}
      aria-orientation="vertical"
    />
  );
};

export default VerticalDivider;
