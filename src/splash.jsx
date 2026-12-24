import { createRoot } from "react-dom/client";
import { BodyText } from "xedonium/BodyText";
import { HelperText } from "xedonium/HelperText";
import { Progress } from "xedonium/Progress";
import { Stack } from "xedonium/Stack";
import { ThemeProvider } from "xedonium/theme";
import "@fontsource-variable/hanken-grotesk";
import Logo from "./Logo";
import "./styles.css";

// The same storage key as the app, so the splash screen opens in the theme chosen there.
createRoot(document.getElementById("root")).render(
  <ThemeProvider storageKey="folder-weight-theme" defaultTheme="dark">
    <Stack
      align="center"
      justify="center"
      gap={4}
      className="h-screen cursor-default select-none overflow-hidden border border-app-border"
    >
      <Logo className="h-20 w-20" />
      <Stack align="center" gap={1}>
        <BodyText as="h1" className="!text-xl font-semibold">
          folder-weight
        </BodyText>
        <HelperText>See what is using your space</HelperText>
      </Stack>
      <Progress className="mt-2 w-40" aria-label="Starting folder-weight" />
    </Stack>
  </ThemeProvider>,
);
