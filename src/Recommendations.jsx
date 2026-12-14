import { useState } from "react";
import { Alert } from "xedonium/Alert";
import { BodyText } from "xedonium/BodyText";
import { Button } from "xedonium/Button";
import { Card } from "xedonium/Card";
import { Checkbox } from "xedonium/Checkbox";
import { Chip } from "xedonium/Chip";
import { CodeDisplay } from "xedonium/CodeDisplay";
import { Divider } from "xedonium/Divider";
import { Flex } from "xedonium/Flex";
import { HelperText } from "xedonium/HelperText";
import { Modal } from "xedonium/Modal";
import { Stack } from "xedonium/Stack";
import ChevronRightIcon from "xedonium/icons/ChevronRight";
import TerminalIcon from "xedonium/icons/Terminal";
import { TIERS } from "./categories";
import { buildCleanupScript } from "./cleanupScript";
import { formatSize } from "./format";

const sumSizes = (items) => items.reduce((sum, item) => sum + item.size, 0);

function Size({ bytes, className = "" }) {
  return (
    <BodyText as="span" className={`shrink-0 whitespace-nowrap ${className}`}>
      {formatSize(bytes)}
    </BodyText>
  );
}

function Row({ recommendation, selected, onToggle, onDetails }) {
  const { title, locations, size } = recommendation;
  const paths = locations.map((location) => location.path);
  const count = paths.filter((path) => selected.has(path)).length;

  return (
    <Flex align="center" gap={2} className="py-2.5 pl-5 pr-3">
      <Flex className="min-w-0 flex-1" direction="column" gap={0}>
        <Checkbox
          label={<span className="font-medium leading-5">{title}</span>}
          checked={count === paths.length}
          indeterminate={count > 0 && count < paths.length}
          onChange={(checked) => onToggle(paths, checked)}
        />
        <HelperText className="truncate pl-6" title={paths[0]}>
          {paths.length === 1 ? paths[0] : `${paths.length} locations`}
        </HelperText>
      </Flex>
      <Size bytes={size} className="font-medium" />
      <Button
        variant="flat"
        className="!px-1.5"
        aria-label={`${title}: details`}
        onClick={onDetails}
      >
        <ChevronRightIcon />
      </Button>
    </Flex>
  );
}

export default function Recommendations({
  recommendations,
  selected,
  onToggle,
}) {
  const [detailsId, setDetailsId] = useState(null);
  const [scriptOpen, setScriptOpen] = useState(false);

  const details = recommendations.find(({ id }) => id === detailsId);
  const selectedSize = sumSizes(
    recommendations
      .flatMap((recommendation) => recommendation.locations)
      .filter((location) => selected.has(location.path)),
  );

  return (
    <Card
      title="Recommendations"
      headingLevel={2}
      subtitle="Select items to build a cleanup script"
      padded={false}
      className="min-h-0 w-full shrink-0 lg:w-96 [&>div]:relative [&>div]:min-h-0 [&>div]:overflow-y-auto"
      footer={
        recommendations.length > 0 && (
          <Flex align="center" justify="between">
            <BodyText as="span">
              {selected.size === 0
                ? "Nothing selected"
                : `${formatSize(selectedSize)} selected`}
            </BodyText>
            <Button
              disabled={selected.size === 0}
              onClick={() => setScriptOpen(true)}
            >
              <TerminalIcon /> Cleanup script
            </Button>
          </Flex>
        )
      }
    >
      {recommendations.length === 0 && (
        <BodyText className="p-5">
          No known caches or build output in this folder.
        </BodyText>
      )}

      {Object.entries(TIERS).map(([tier, { label, tone }]) => {
        const rows = recommendations.filter((item) => item.tier === tier);
        if (rows.length === 0) return null;
        return (
          <Stack key={tier} gap={0}>
            <Flex align="center" justify="between" className="px-5 py-3">
              <Chip tone={tone}>{label}</Chip>
              <Size bytes={sumSizes(rows)} className="!text-app-muted" />
            </Flex>
            {rows.map((recommendation) => (
              <Stack key={recommendation.id} gap={0}>
                <Divider />
                <Row
                  recommendation={recommendation}
                  selected={selected}
                  onToggle={onToggle}
                  onDetails={() => setDetailsId(recommendation.id)}
                />
              </Stack>
            ))}
            <Divider />
          </Stack>
        );
      })}

      <Modal
        open={Boolean(details)}
        onClose={() => setDetailsId(null)}
        title={details?.title}
        maxWidth="max-w-2xl"
      >
        {details && (
          <Stack gap={3} className="p-6">
            <BodyText>{details.note}</BodyText>
            <Stack gap={0}>
              {details.locations.map(({ path, size }) => (
                <Flex key={path} align="center" justify="between">
                  <Checkbox
                    className="min-w-0"
                    label={
                      <span className="break-all py-1 text-sm leading-5">
                        {path}
                      </span>
                    }
                    checked={selected.has(path)}
                    onChange={(checked) => onToggle([path], checked)}
                  />
                  <Size bytes={size} />
                </Flex>
              ))}
            </Stack>
          </Stack>
        )}
      </Modal>

      <Modal
        open={scriptOpen}
        onClose={() => setScriptOpen(false)}
        title="Cleanup script"
        maxWidth="max-w-3xl"
      >
        <Stack gap={4} className="p-6">
          <Alert tone="warning" title="This deletes files permanently">
            folder-weight does not run it. Check the list, then paste it into
            PowerShell yourself to free about {formatSize(selectedSize)}.
          </Alert>
          <CodeDisplay
            title="PowerShell"
            code={buildCleanupScript(recommendations, selected)}
            maxHeight="45vh"
          />
        </Stack>
      </Modal>
    </Card>
  );
}
