"use client";

import * as React from "react";
import { IconX } from "@tabler/icons-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

/**
 * A minimal, read-only record preview: a header (title, optional
 * subtitle/tags), a main column of fact sections — each an even two-column
 * grid, separated with a plain <Separator /> — and an optional narrow
 * "stats" aside on the right, split off by a vertical separator. No tabs,
 * no stage stepper, no actions — this is a look-up surface, not a workspace.
 */
export function DetailSheet({ open, onOpenChange, title, subtitle, tags, aside, children }) {
  const sections = React.Children.toArray(children).filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[85vh] w-[min(94vw,50rem)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-none"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b px-6 py-5">
          <div className="flex min-w-0 flex-col gap-1.5">
            {subtitle && (
              <span className="text-xs text-muted-foreground">{subtitle}</span>
            )}
            <DialogTitle className="truncate text-lg leading-tight font-semibold">
              {title}
            </DialogTitle>
            {tags?.length ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">{tags}</div>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={() => onOpenChange(false)}
            title="Close"
          >
            <IconX className="size-4" />
          </Button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto sm:flex-row sm:overflow-hidden">
          <div className="min-h-0 flex-1 overflow-y-auto pb-2">
            {sections.map((section, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Separator />}
                {section}
              </React.Fragment>
            ))}
          </div>

          {aside?.length ? (
            <>
              <Separator className="sm:hidden" />
              <Separator orientation="vertical" className="hidden sm:block" />
              <aside className="flex w-full shrink-0 flex-col gap-3 overflow-y-auto p-6 sm:w-56">
                {aside}
              </aside>
            </>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------------------------------------------------------- pieces */

const TAG_TONES = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  green: "bg-green-500/10 text-green-600 dark:text-green-400",
  red: "bg-red-500/10 text-red-600 dark:text-red-400",
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  muted: "bg-muted text-muted-foreground",
};

export function DetailTag({ tone = "muted", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
        TAG_TONES[tone] || TAG_TONES.muted
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

/** A titled group of fields, laid out as an even two-column grid. */
export function DetailSection({ title, children }) {
  return (
    <section className="flex flex-col gap-3 px-6 py-4">
      {title && (
        <h3 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h3>
      )}
      <div className="grid grid-cols-2 gap-x-8 gap-y-3">{children}</div>
    </section>
  );
}

/** Label above value, stacked — one cell of the section's two-column grid. */
export function DetailField({ label, value }) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="truncate font-medium">{value ?? "—"}</span>
    </div>
  );
}

/** Label + paragraph — for freeform text like notes or a defect reason.
 *  Always spans the full width of the section's grid. */
export function DetailText({ label, value }) {
  if (!value) return null;
  return (
    <div className="col-span-2 flex flex-col gap-1 text-sm">
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <p className="leading-relaxed whitespace-pre-wrap text-foreground">{value}</p>
    </div>
  );
}

/** A short list of related records, each just a title + trailing meta.
 *  Spans full width so rows don't get squeezed into a half column. */
export function DetailList({ children }) {
  return <div className="col-span-2 flex flex-col gap-2">{children}</div>;
}

export function DetailListRow({ title, meta }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="truncate">{title}</span>
      {meta && (
        <span className="shrink-0 text-xs text-muted-foreground">{meta}</span>
      )}
    </div>
  );
}

export function DetailEmpty({ children }) {
  return <p className="col-span-2 text-sm text-muted-foreground">{children}</p>;
}

/**
 * A single stat card for the sheet's `aside` slot — the "Project Stats"
 * panel from the design brief. A light chip with a small icon/label row
 * and the number underneath; stack a few in `aside` to fill the rail.
 */
export function DetailStatCard({ icon, label, value, caption }) {
  return (
    <div className="rounded-xl border bg-muted/30 px-3.5 py-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 text-lg leading-none font-semibold tabular-nums">{value}</div>
      {caption && <div className="mt-1.5 text-xs text-muted-foreground">{caption}</div>}
    </div>
  );
}
