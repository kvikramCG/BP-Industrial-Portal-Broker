// components/DynamicModal.tsx
import React from "react";
import styles from "../../../styles/modal.module.css";

interface DynamicModalProps {
  title?: string;
  subtitle?: string;
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const Modal: React.FC<DynamicModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  // Close modal if click outside content
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      // onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.content}>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
