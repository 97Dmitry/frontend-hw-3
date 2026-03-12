import { InputHTMLAttributes } from "react";

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export const Slider = ({ label, ...rest }: SliderProps) => {
  return (
    <label className="slider">
      <span className="slider__label">{label}</span>
      <input className="slider__input" type="range" {...rest} />
    </label>
  );
};

