import React from "react";
import styles from '../../../styles/horizontal-divider.module.css';

interface HorizontalDividerProps {
  height?: string;
  color?: string;
  margin?: string;
  opacity?: number;
  thickness?: string;
  style?: React.CSSProperties;
  className?: string;
}

const HorizontalDivider: React.FC<HorizontalDividerProps> = ({
  height = "1px",
  color = "#e0e0e0",
  margin = "0px 0px 0px 0px",
  opacity = 0.6,
  thickness = "100%",
  style = {},
  className = "",
}) => {
  return (
    <div
      role="separator"
      className={`${styles.container} ${className}`}
      style={{
        height,
        backgroundColor: color,
        margin,
        width: thickness,
        opacity,
        ...style,
      }}
    />
  );
};

export default HorizontalDivider;
