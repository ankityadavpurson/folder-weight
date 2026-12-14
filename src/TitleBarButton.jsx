import { Button } from "xedonium/Button";

/**
 * Icon button in the title bar. All of them share this size, hover and focus style. The focus ring is drawn inside
 * the button, so it never touches its neighbours or the line under the bar.
 */
export default function TitleBarButton({ label, className = "", ...props }) {
  return (
    <Button
      variant="flat"
      tooltip={label}
      aria-label={label}
      className={`h-9 w-9 shrink-0 !border-0 !p-0 hover:!bg-app-text/10 focus-visible:!-outline-offset-2 ${className}`}
      {...props}
    />
  );
}
