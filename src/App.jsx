import { useEffect, useState } from "react";
import { Alert } from "xedonium/Alert";
import { AppBar } from "xedonium/AppBar";
import { Backdrop } from "xedonium/Backdrop";
import { BodyText } from "xedonium/BodyText";
import { Button } from "xedonium/Button";
import { Card } from "xedonium/Card";
import { Flex } from "xedonium/Flex";
import { Loader } from "xedonium/Loader";
import { Stack } from "xedonium/Stack";
import HardDriveIcon from "xedonium/icons/HardDrive";
import HomeIcon from "xedonium/icons/Home";
import MoonIcon from "xedonium/icons/Moon";
import RefreshIcon from "xedonium/icons/RefreshCw";
import SunIcon from "xedonium/icons/Sun";
import { useTheme } from "xedonium/theme";
import Explorer from "./Explorer";
import Recommendations from "./Recommendations";
import TitleBarButton from "./TitleBarButton";
import WindowControls from "./WindowControls";
import { formatSize } from "./format";

export default function App() {
  const { activeTheme, toggleTheme } = useTheme();
  const isDark = activeTheme === "dark";
  // The last scan: { rootPath, recommendations, skipped }. `view` is the folder open inside it.
  const [scan, setScan] = useState(null);
  const [view, setView] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => window.electron.onScanProgress(setProgress), []);

  async function scanFolder(path) {
    setLoading(true);
    setProgress(null);
    setError(null);
    try {
      const result = await window.electron.scanFolder(path);
      setScan({
        rootPath: result.view.path,
        recommendations: result.recommendations,
        skipped: result.skipped,
      });
      setView(result.view);
      setSelected(new Set());
    } catch {
      setError(
        `Could not read ${path}. It may have been moved, or you may not have permission to open it.`,
      );
    } finally {
      setLoading(false);
    }
  }

  async function selectFolder() {
    const path = await window.electron.selectFolder();
    if (path) scanFolder(path);
  }

  async function scanHome() {
    scanFolder(await window.electron.getHomeFolder());
  }

  async function openItem(item) {
    if (!item.isFolder) {
      window.electron.showInFolder(item.path);
      return;
    }
    try {
      setView(await window.electron.viewFolder(item.path));
    } catch {
      setError(`Could not open ${item.path}. Try scanning again.`);
    }
  }

  function toggle(paths, checked) {
    const next = new Set(selected);
    for (const path of paths) {
      if (checked) next.add(path);
      else next.delete(path);
    }
    setSelected(next);
  }

  return (
    <Flex direction="column" gap={0} className="h-screen select-none">
      {/* 56px plus the line under it. The right padding leaves room for the window buttons. */}
      <Flex
        as="header"
        align="center"
        className="title-bar [&>div]:min-w-0 [&>div]:flex-1 h-[57px] shrink-0 border-b border-app-border pl-4 pr-36"
      >
        <AppBar
          embedded
          brand="folder-weight"
          logo={<HardDriveIcon className="h-5 w-5" />}
          brandHref="#"
          hideBrandOnMobile
          themeToggle={false}
          actions={
            <Flex align="center" gap={1}>
              <TitleBarButton
                label={
                  isDark ? "Switch to light theme" : "Switch to dark theme"
                }
                onClick={toggleTheme}
              >
                {isDark ? <MoonIcon /> : <SunIcon />}
              </TitleBarButton>
              {scan && (
                <TitleBarButton
                  label="Scan again"
                  onClick={() => scanFolder(scan.rootPath)}
                >
                  <RefreshIcon />
                </TitleBarButton>
              )}
              <Button className="ml-2 h-9" onClick={selectFolder}>
                Select folder
              </Button>
            </Flex>
          }
        />
      </Flex>
      <WindowControls />

      <Stack
        as="main"
        gap={4}
        className="relative min-h-0 flex-1 overflow-y-auto p-4 [&>*]:shrink-0"
      >
        {error && (
          <Alert tone="danger" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {scan?.skipped > 0 && (
          <Alert tone="warning">
            {scan.skipped.toLocaleString()} item(s) could not be read, so the
            sizes shown may be too low.
          </Alert>
        )}

        {scan ? (
          <Flex
            direction="column"
            gap={4}
            className="lg:min-h-[34rem] lg:flex-1 lg:basis-0 lg:flex-row"
          >
            <Explorer rootPath={scan.rootPath} view={view} onOpen={openItem} />
            <Recommendations
              recommendations={scan.recommendations}
              selected={selected}
              onToggle={toggle}
            />
          </Flex>
        ) : (
          <Card
            title="See what is using your space"
            headingLevel={2}
            className="m-auto w-full max-w-lg"
          >
            <Stack gap={4}>
              <BodyText>
                Scan a folder to see what takes up space in it and what you can
                clean up. Scanning only reads, it never deletes anything.
              </BodyText>
              <Flex gap={2} wrap>
                <Button onClick={scanHome}>
                  <HomeIcon /> Scan home folder
                </Button>
                <Button variant="secondary" onClick={selectFolder}>
                  Choose a folder
                </Button>
              </Flex>
            </Stack>
          </Card>
        )}
      </Stack>

      <Backdrop open={loading}>
        <Loader
          variant="card"
          label="Scanning folder"
          description={
            progress
              ? `${progress.files.toLocaleString()} files, ${formatSize(progress.size)}`
              : "Large folders can take a few minutes."
          }
        />
      </Backdrop>
    </Flex>
  );
}
