import React from "react";
import styles from "../../../styles/overview.module.css";

export default function SkeletonCard({ height = 120 }: { height?: number }) {
  return (
    <div
      className={styles.skeletonCard}
      style={{ height, borderRadius: 8, background: "#f3f3f3", boxShadow: "0px 2px 20px 0px #00000014", marginBottom: 16 }}
    >
      <div className={styles.skeletonShimmer} />
    </div>
  );
}
