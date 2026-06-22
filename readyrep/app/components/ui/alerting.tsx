// components/Alert.tsx
import React from "react";

import styles from "../../../styles/alerting.module.css";

type AlertType = "success" | "error" | "warning" | "info";

interface AlertProps {
  type?: AlertType;
  title: string;
  description?: string;
}

const Alert: React.FC<AlertProps> = ({ type = "info", title, description }) => {
  return (
    <div className={`${styles.alert} ${styles[`alert-${type}`]}`}>
      <div className={styles["alert-title"]}>{title}</div>
      {description && (
        <div className={styles["alert-description"]}>{description}</div>
      )}
    </div>
  );
};

export default Alert;
