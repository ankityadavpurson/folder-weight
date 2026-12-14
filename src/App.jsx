import { useState } from "react";
import { Alert } from "xedonium/Alert";
import { AppBar } from "xedonium/AppBar";
import { Backdrop } from "xedonium/Backdrop";
import { BodyText } from "xedonium/BodyText";
import { Button } from "xedonium/Button";
import { Card } from "xedonium/Card";
import { Flex } from "xedonium/Flex";
import { Grid } from "xedonium/Grid";
import { Loader } from "xedonium/Loader";
import { PageLayout } from "xedonium/PageLayout";
import { Stack } from "xedonium/Stack";
import { StatCard } from "xedonium/StatCard";
import ArrowLeftIcon from "xedonium/icons/ArrowLeft";
import ExternalLinkIcon from "xedonium/icons/ExternalLink";
import FileIcon from "xedonium/icons/File";
import FolderIcon from "xedonium/icons/Folder";
import HardDriveIcon from "xedonium/icons/HardDrive";
import ItemList from "./ItemList";
import { formatSize } from "./format";

export default function App() {
  // Opened folders, current one last, so Back can return to the previous one.
  const [history, setHistory] = useState([]);
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const folderPath = history.at(-1);

  async function openFolder(nextHistory) {
    setLoading(true);
    setError(null);
    const path = nextHistory.at(-1);
    try {
      setScan(await window.electron.getFolderSize(path));
      setHistory(nextHistory);
      window.scrollTo(0, 0);
    } catch {
      setError(
        `Could not read ${path}. It may have been moved, or you may not have permission to open it.`
      );
    } finally {
      setLoading(false);
    }
  }

  async function selectFolder() {
    const path = await window.electron.selectFolder();
    if (path) openFolder([path]);
  }

  function openItem(item) {
    if (item.isFolder) openFolder([...history, item.path]);
    else window.electron.showInFolder(item.path);
  }

  const folders = scan?.data.filter((item) => item.isFolder) ?? [];
  const files = scan?.data.filter((item) => !item.isFolder) ?? [];

  return (
    <Flex direction="column" gap={0} className="min-h-screen select-none">
      <AppBar
        brand="folder-weight"
        logo={<HardDriveIcon className="h-5 w-5" />}
        brandHref="#"
        actions={<Button onClick={selectFolder}>Select folder</Button>}
      />
      <PageLayout>
        <Stack gap={6}>
          {error && (
            <Alert tone="danger" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {!scan && (
            <Card title="No folder selected" headingLevel={2}>
              <BodyText>
                Select a folder to see how much space its files and folders use.
              </BodyText>
            </Card>
          )}

          {scan && (
            <>
              <Flex align="center" justify="between">
                <BodyText className="min-w-0 truncate" title={folderPath}>
                  {folderPath}
                </BodyText>
                <Flex gap={2} className="shrink-0">
                  {history.length > 1 && (
                    <Button
                      variant="secondary"
                      onClick={() => openFolder(history.slice(0, -1))}
                    >
                      <ArrowLeftIcon /> Back
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    onClick={() => window.electron.showInFolder(folderPath)}
                  >
                    <ExternalLinkIcon /> Show in Explorer
                  </Button>
                </Flex>
              </Flex>

              <Grid cols={3} responsive={false}>
                <StatCard
                  label="Total size"
                  value={formatSize(scan.totalSize)}
                  icon={<HardDriveIcon />}
                />
                <StatCard
                  label="Folders"
                  value={folders.length}
                  icon={<FolderIcon />}
                />
                <StatCard
                  label="Files"
                  value={files.length}
                  icon={<FileIcon />}
                />
              </Grid>

              {scan.skipped > 0 && (
                <Alert tone="warning">
                  {scan.skipped} item(s) could not be read, so the sizes shown
                  may be too low.
                </Alert>
              )}

              {scan.data.length === 0 && (
                <BodyText>This folder is empty.</BodyText>
              )}

              <ItemList
                key={`folders:${folderPath}`}
                title="Folders"
                items={folders}
                totalSize={scan.totalSize}
                onOpen={openItem}
              />
              <ItemList
                key={`files:${folderPath}`}
                title="Files"
                items={files}
                totalSize={scan.totalSize}
                onOpen={openItem}
              />
            </>
          )}
        </Stack>
      </PageLayout>

      <Backdrop open={loading}>
        <Loader variant="card" label="Scanning folder" description="Large folders can take a while." />
      </Backdrop>
    </Flex>
  );
}
