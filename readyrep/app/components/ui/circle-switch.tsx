import React from "react";
import styles from "../../../styles/circle-switch.module.css";

interface CircleSwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

const CircleSwitch: React.FC<CircleSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  className = "",
}) => {
  const [isChecked, setIsChecked] = React.useState<boolean>(checked ?? false);

  const toggle = () => {
    if (disabled) return;
    const newState = !isChecked;
    setIsChecked(newState);
    onChange?.(newState);
  };

  React.useEffect(() => {
    if (typeof checked === "boolean") {
      setIsChecked(checked);
    }
  }, [checked]);

  return (
    <button
      type="button"
      onClick={toggle}
      className={`${styles.switch} ${isChecked ? styles.active : ""} ${disabled ? styles.disabled : ""} ${className}`}
      aria-pressed={isChecked}
      disabled={disabled}
    >
      <div className={styles.knob} />
    </button>
  );
};

export default CircleSwitch;
