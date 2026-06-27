"use client";

import Modal from "../ui/modal-box";
import styles from "../../../styles/comment-modal.module.css";

interface CommentModalProps {
  isOpen: boolean;
  comment: string;
  onClose: () => void;
}

export function CommentModal({ isOpen, comment, onClose }: CommentModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>Comment</h2>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className={styles.body}>
          <p className={styles.commentText}>{comment}</p>
        </div>
        <div className={styles.footer}>
          <button type="button" className={styles.closeOutlineButton} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
