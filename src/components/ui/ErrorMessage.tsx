import { ReactNode } from "react";

export interface ErrorMessageProps {
  children: ReactNode;
}

export const ErrorMessage = ({ children }: ErrorMessageProps) => {
  return (
    <div className="error-message" role="alert">
      <span className="error-message__icon">!</span>
      <span className="error-message__text">{children}</span>
    </div>
  );
};

