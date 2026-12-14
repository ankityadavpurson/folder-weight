import { useState } from "react";
import { Button } from "xedonium/Button";
import { Flex } from "xedonium/Flex";
import { Label } from "xedonium/Label";
import { List } from "xedonium/List";
import { Progress } from "xedonium/Progress";
import { Stack } from "xedonium/Stack";
import FileIcon from "xedonium/icons/File";
import FolderIcon from "xedonium/icons/Folder";
import { formatPercentage, formatSize, getPercentage } from "./format";

const PAGE = 200;

/** Items of one kind, largest first, each with a bar for its share of the folder. */
export default function ItemList({ title, items, totalSize, onOpen }) {
  const [visible, setVisible] = useState(PAGE);
  if (items.length === 0) return null;

  return (
    <Stack gap={2}>
      <Label as="h2">
        {title} ({items.length})
      </Label>
      <List
        items={items.slice(0, visible).map((item) => {
          const percentage = getPercentage(item.size, totalSize);
          return {
            key: item.path,
            leading: item.isFolder ? (
              <FolderIcon className="h-6 w-6" />
            ) : (
              <FileIcon className="h-6 w-6" />
            ),
            primary: <span title={item.name}>{item.name}</span>,
            secondary: (
              <Progress
                className="mt-2"
                value={percentage}
                aria-label={`${item.name}: share of folder`}
              />
            ),
            trailing: (
              <Flex as="span" direction="column" align="end" className="w-20">
                <span className="text-sm text-app-text">
                  {formatSize(item.size)}
                </span>
                <span>{formatPercentage(percentage)}</span>
              </Flex>
            ),
            onClick: () => onOpen(item),
          };
        })}
      />
      {items.length > visible && (
        <Button variant="secondary" onClick={() => setVisible(visible + PAGE)}>
          Show more ({items.length - visible} left)
        </Button>
      )}
    </Stack>
  );
}
