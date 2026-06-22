import React from "react";
import { createPortal } from "react-dom";
import { Button } from "./button";

interface PopupProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
  buttonText?: string;
}

const Popup: React.FC<PopupProps> = ({
  open,
  onClose,
  title = "Success!",
  children,
  buttonText = "OK",
}) => {
  if (!open) return null;
  return createPortal(
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: 32,
          borderRadius: 8,
          minWidth: 300,
          textAlign: "center",
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        }}
        onClick={(e) => e.stopPropagation()} 
      >
        <h3 style={{ marginBottom: 16 , color: "#28519e" , fontSize: "1.25rem" }}>{title}</h3>
        <div style={{ marginBottom: 24 , color: "#343435" }}>{children}</div>
        <Button
          onClick={onClose}
          style={{
            padding: "8px 24px",
            borderRadius: 4,
            background: "#28519e",
            color: "#fff",
            border: "none",
            cursor: "pointer",
          }}
        >
          {buttonText}
        </Button>
      </div>
    </div>,
    document.body
  );
};

export default Popup;
