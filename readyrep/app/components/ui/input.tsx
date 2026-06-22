import * as React from "react";
import { cn } from "@/lib/utils";
import styles from "../../../styles/input.module.css" // CSS module import

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(styles.input, className)}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
