import { Select } from "@base-ui/react/select";
import { format, isSameDay, isValid, parse } from "date-fns";
import { CalendarClock, ChevronDown, Clock3 } from "lucide-react";
import { useState } from "react";
import { fr } from "react-day-picker/locale";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";

const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

type DateTimePickerProps = {
  value: Date;
  onChange: (value: Date) => void;
  disabled?: boolean;
};

export default function DateTimePicker({ value, onChange, disabled }: DateTimePickerProps) {
  const { t, i18n } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger disabled={disabled} render={<Button variant="outline" size="sm" />}>
        <CalendarClock aria-hidden="true" />
        <span className="sr-only">{t("common:date.edit")}</span>
        {value.toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" })}
      </DialogTrigger>
      <DialogContent forceOverlay showCloseButton={false} className="w-fit">
        <DialogTitle>{t("common:date.edit")}</DialogTitle>
        <DateTimeEditor value={value} onChange={onChange} disabled={disabled} />
      </DialogContent>
    </Dialog>
  );
}

function DateTimeEditor({ value, onChange, disabled }: DateTimePickerProps) {
  const { t } = useTranslation();
  const [day, setDay] = useState(value);
  const [hour, setHour] = useState(format(value, "HH"));
  const [minute, setMinute] = useState(format(value, "mm"));

  const time = `${hour}:${minute}`;
  const selected = parse(time, "HH:mm", day);
  const validTime = isValid(selected) && format(selected, "HH:mm") === time;
  const unchanged = isSameDay(day, value) && time === format(value, "HH:mm");

  return (
    <>
      <Calendar
        mode="single"
        required
        fixedWeeks
        locale={fr}
        defaultMonth={value}
        selected={day}
        onSelect={setDay}
        className="bg-transparent p-0 [--cell-size:min(2.5rem,9vw)]"
      />
      <div className="flex items-center justify-between border-t pt-4">
        <span className="flex items-center gap-2 font-medium">
          <Clock3 aria-hidden="true" className="size-4 text-muted-foreground" />
          {t("common:date.time")}
        </span>
        <div className="flex items-center gap-1">
          <TimeSelect
            label={t("common:date.hours")}
            options={hours}
            value={hour}
            onChange={setHour}
          />
          <span aria-hidden="true" className="font-semibold text-muted-foreground">
            :
          </span>
          <TimeSelect
            label={t("common:date.minutes")}
            options={minutes}
            value={minute}
            onChange={setMinute}
          />
        </div>
      </div>
      {!validTime && (
        <p role="alert" className="text-sm text-destructive">
          {t("common:date.invalidTime")}
        </p>
      )}
      <DialogFooter className="flex-row justify-end">
        <DialogClose render={<Button variant="outline" />}>
          {t("common:actions.cancel")}
        </DialogClose>
        <DialogClose
          render={<Button />}
          disabled={disabled || !validTime || unchanged}
          onClick={() => onChange(selected)}
        >
          {t("common:actions.confirm")}
        </DialogClose>
      </DialogFooter>
    </>
  );
}

type TimeSelectProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

function TimeSelect({ label, options, value, onChange }: TimeSelectProps) {
  return (
    <Select.Root value={value} onValueChange={(next) => next !== null && onChange(next)}>
      <Select.Trigger
        aria-label={label}
        render={<Button variant="outline" size="lg" />}
        className="w-16 cursor-pointer gap-1.5 text-base font-semibold tabular-nums"
      >
        <Select.Value />
        <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          alignItemWithTrigger={false}
          align="center"
          sideOffset={6}
          className="z-50"
        >
          <Select.Popup className="w-18 overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-xl ring-1 ring-foreground/10 outline-none dark:bg-muted">
            <Select.List className="max-h-[min(11.25rem,var(--available-height)-0.5rem)] scroll-py-18 overflow-y-auto overscroll-contain [scrollbar-width:none]">
              {options.map((option) => (
                <Select.Item
                  key={option}
                  value={option}
                  className="flex h-9 cursor-pointer items-center justify-center rounded-lg text-sm font-medium tabular-nums outline-none select-none aria-selected:bg-primary aria-selected:text-primary-foreground data-highlighted:not-aria-selected:bg-foreground/10"
                >
                  <Select.ItemText>{option}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
