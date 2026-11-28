import { Button as HeroButton, type ButtonProps } from "@heroui/react";
export function Button({ className = "", variant = "solid", ...props }: ButtonProps) {
  return (
    <HeroButton
      {...props}
      variant={variant}
      radius="sm"
      className={`app-button app-button-${variant} ${className}`}
    />
  );
}
