import { useState } from "react";
import { BodyText } from "xedonium/BodyText";
import { Breadcrumb } from "xedonium/Breadcrumb";
import { Button } from "xedonium/Button";
import { Card } from "xedonium/Card";
import { Flex } from "xedonium/Flex";
import { Stack } from "xedonium/Stack";
import { ToggleButton } from "xedonium/ToggleButton";
import { ToggleButtonGroup } from "xedonium/ToggleButtonGroup";
import ExternalLinkIcon from "xedonium/icons/ExternalLink";
import ItemList from "./ItemList";
import Treemap from "./Treemap";
import { formatSize } from "./format";

/**
 * The folders from the scanned one down to the open one. In deep folders the middle ones fold into a "…" that goes
 * one step up from the folders still shown.
 */
function getCrumbs(rootPath, path) {
  const crumbs = [{ label: rootPath, href: rootPath }];
  let current = rootPath.replace(/\\$/, "");
  for (const name of path.slice(current.length).split("\\")) {
    if (!name) continue;
    current += `\\${name}`;
    crumbs.push({ label: name, href: current });
  }
  if (crumbs.length > 4)
    crumbs.splice(1, crumbs.length - 3, { ...crumbs.at(-3), label: "…" });
  return crumbs.map(({ label, href }) => ({
    href,
    label: (
      <span className="block truncate" title={href}>
        {label}
      </span>
    ),
  }));
}

export default function Explorer({ rootPath, view, onOpen }) {
  const [mode, setMode] = useState("category");

  const CrumbLink = ({ href, ...props }) => (
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault();
        onOpen({ path: href, isFolder: true });
      }}
      {...props}
    />
  );

  return (
    <Card
      title="Explorer"
      headingLevel={2}
      subtitle="Sized by space used. Click a tile to open it."
      className="min-h-0 min-w-0 flex-1"
      actions={
        <ToggleButtonGroup
          exclusive
          aria-label="Explorer view"
          value={mode}
          onChange={(value) => value && setMode(value)}
        >
          <ToggleButton value="category">Category</ToggleButton>
          <ToggleButton value="cleanup">Cleanup</ToggleButton>
          <ToggleButton value="list">List</ToggleButton>
        </ToggleButtonGroup>
      }
    >
      <Stack gap={3} className="h-full">
        <Flex align="center" justify="between">
          <Breadcrumb
            items={getCrumbs(rootPath, view.path)}
            linkComponent={CrumbLink}
            linkProp="href"
            className="breadcrumb min-w-0 flex-1"
          />
          <Flex align="center" gap={2} className="shrink-0">
            <BodyText as="span" className="!text-lg font-semibold">
              {formatSize(view.size)}
            </BodyText>
            <Button
              variant="flat"
              className="-mr-2 !p-2"
              tooltip="Show in Explorer"
              aria-label="Show in Explorer"
              onClick={() => window.electron.showInFolder(view.path)}
            >
              <ExternalLinkIcon className="h-5 w-5" />
            </Button>
          </Flex>
        </Flex>

        {view.items.length === 0 && <BodyText>This folder is empty.</BodyText>}
        {view.items.length > 0 && view.size === 0 && mode !== "list" && (
          <BodyText>
            Everything in this folder is 0 bytes. Switch to List to see it.
          </BodyText>
        )}

        {mode === "list" ? (
          <Stack
            key={view.path}
            gap={6}
            className="min-h-[20rem] flex-1 basis-0 overflow-y-auto"
          >
            {[
              ["Folders", true],
              ["Files", false],
            ].map(([title, isFolder]) => (
              <ItemList
                key={title}
                title={title}
                items={view.items.filter((item) => item.isFolder === isFolder)}
                totalSize={view.size}
                onOpen={onOpen}
              />
            ))}
          </Stack>
        ) : (
          view.size > 0 && (
            <>
              <Treemap
                view={view}
                mode={mode}
                onOpen={onOpen}
                onShowAll={() => setMode("list")}
              />
            </>
          )
        )}
      </Stack>
    </Card>
  );
}
