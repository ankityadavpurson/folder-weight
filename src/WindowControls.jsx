import { useEffect, useState } from "react";
import { Flex } from "xedonium/Flex";
import CloseIcon from "xedonium/icons/Close";
import MaximizeIcon from "xedonium/icons/Maximize";
import MinimizeIcon from "xedonium/icons/Minimize";
import MinusIcon from "xedonium/icons/Minus";
import TitleBarButton from "./TitleBarButton";

/**
 * Minimize, maximize and close. They sit above the scan overlay and dialogs, so the window can always be minimized
 * or closed, even during a long scan.
 */
export default function WindowControls() {
  const [maximized, setMaximized] = useState(false);
  useEffect(() => window.electron.onWindowMaximized(setMaximized), []);

  return (
    <Flex
      align="center"
      gap={1}
      role="group"
      aria-label="Window"
      className="window-controls fixed right-2.5 top-2.5 z-[90]"
    >
      <TitleBarButton label="Minimize" onClick={window.electron.minimizeWindow}>
        <MinusIcon />
      </TitleBarButton>
      <TitleBarButton
        label={maximized ? "Restore" : "Maximize"}
        onClick={window.electron.toggleMaximizeWindow}
      >
        {maximized ? <MinimizeIcon /> : <MaximizeIcon />}
      </TitleBarButton>
      <TitleBarButton
        label="Close"
        className="hover:!bg-status-danger-solid hover:!text-status-danger-solid-text"
        onClick={window.electron.closeWindow}
      >
        {/* Set so that it follows the button's colour instead of its own. */}
        <CloseIcon className="h-4 w-4" />
      </TitleBarButton>
    </Flex>
  );
}
