import { ChevronDownIcon, ListFilterIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Heading } from "@/components/layout/heading";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

type GroupButtonProps<Key extends string> = {
  categories: Record<Key, string>;
  category: string;
  onCategoryChange: (category: Key) => void;
  prefix?: string;
};

export default function GroupDropdownMenu<Key extends string>({
  categories,
  category,
  onCategoryChange,
  prefix
}: GroupButtonProps<Key>) {
  const { t } = useTranslation();
  const keys = Object.keys(categories) as Key[];
  const labelPrefix = prefix ?? t("common:labels.by");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="lg" className="flex w-[185px] max-w-full justify-between">
            <div className="flex min-w-0 flex-row items-center gap-2">
              <ListFilterIcon className="shrink-0" />
              <Heading level={4} className="truncate">
                {labelPrefix ? `${labelPrefix} ${category.toLowerCase()}` : category}
              </Heading>
            </div>
            <ChevronDownIcon className="shrink-0 opacity-60" />
          </Button>
        }
      />
      <DropdownMenuContent>
        {keys.map((key) => (
          <DropdownMenuItem variant="default" key={key} onClick={() => onCategoryChange(key)}>
            <Heading level={4}>{categories[key]}</Heading>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
