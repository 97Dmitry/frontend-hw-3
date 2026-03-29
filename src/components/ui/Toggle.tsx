import { InputHTMLAttributes } from "react";

export interface ToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export const Toggle = ({ label, ...rest }: ToggleProps) => {
  return (
    <label className="toggle">
      <input className="toggle__input" type="checkbox" role="switch" {...rest} />
      <span className="toggle__track">
        <span className="toggle__thumb" />
      </span>
      {label && <span className="toggle__label">{label}</span>}
    </label>
  );
};

