"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldTitle } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const fruitToneClasses: Record<string, string> = {
  pinkRose: "bg-gradient-to-br from-[#f9a4c0] via-[#ff6d91] to-[#ff5575]",
  greenLime: "bg-gradient-to-br from-[#a6e548] via-[#80d74e] to-[#5ac649]",
  orangeGold: "bg-gradient-to-br from-[#ffc56e] via-[#ffb24d] to-[#ff9a24]",
  goldSnake: "bg-gradient-to-br from-[#d8b485] via-[#bf9362] to-[#a7764f]",
  appleRed: "bg-gradient-to-br from-[#fb8f96] via-[#f66372] to-[#e44257]",
  purplePlum: "bg-gradient-to-br from-[#b08cff] via-[#886ae3] to-[#6651d5]",
  greenSoft: "bg-gradient-to-br from-[#98e3ba] via-[#74d39c] to-[#4ebd7e]",
};

type CashierPanelProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  className?: string;
  contentClassName?: string;
  footerClassName?: string;
  footer?: ReactNode;
  children: ReactNode;
};

export function CashierPanel({
  title,
  description,
  icon: Icon,
  className,
  contentClassName,
  footerClassName,
  footer,
  children,
}: CashierPanelProps) {
  return (
    <Card
      size="sm"
      className={cn(
        "h-full rounded-[22px] border border-border/85 bg-card/92 shadow-[0_20px_40px_-28px_rgba(15,23,42,0.28)] backdrop-blur-sm",
        className,
      )}
    >
      <CardHeader className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-x-3 gap-y-0 px-4 pt-4 pb-0">
        <div className="flex size-10 items-center justify-center rounded-2xl border border-border/85 bg-background/95 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          <Icon className="size-[18px]" />
        </div>
        <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
          <CardTitle className="text-[15px] leading-5 font-semibold tracking-[-0.01em]">
            {title}
          </CardTitle>
          <CardDescription className="text-[13px] leading-5">
            {description}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-3 px-4 py-3",
          contentClassName,
        )}
      >
        {children}
      </CardContent>
      {footer ? (
        <CardFooter
          className={cn(
            "mt-auto border-0 bg-transparent px-4 pt-0 pb-4",
            footerClassName,
          )}
        >
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  );
}

type CashierMetricFieldProps = {
  label: string;
  value: string;
  active?: boolean;
  disabled?: boolean;
  action?: ReactNode;
  valueClassName?: string;
  className?: string;
};

export function CashierMetricField({
  label,
  value,
  active = false,
  disabled = false,
  action,
  valueClassName,
  className,
}: CashierMetricFieldProps) {
  return (
    <Field
      orientation="horizontal"
      data-disabled={disabled}
      className={cn(
        "grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-lg border border-border/85 bg-background/92 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.78)] transition-colors",
        active && "border-primary bg-primary/10",
        disabled && "bg-muted/60 text-muted-foreground",
        className,
      )}
    >
      <FieldTitle className="text-[13px] font-medium text-muted-foreground">
        {label}
      </FieldTitle>
      <div
        className={cn(
          "justify-self-end text-right text-[15px] leading-none font-semibold tracking-[-0.01em] text-foreground",
          active && "text-primary",
          disabled && "text-muted-foreground",
          valueClassName,
        )}
      >
        {value}
      </div>
      {action ? (
        <div className="flex items-center justify-end">{action}</div>
      ) : null}
    </Field>
  );
}

type CashierEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  className?: string;
  testId?: string;
};

export function CashierEmptyState({
  icon: Icon,
  title,
  description,
  className,
  testId,
}: CashierEmptyStateProps) {
  return (
    <div
      data-testid={testId}
      className={cn(
        "min-h-[184px] rounded-[20px] border border-dashed border-border/85 bg-background/70 px-5 py-4",
        className,
      )}
    >
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
        <div className="flex size-11 items-center justify-center rounded-full bg-muted/75 text-muted-foreground">
          <Icon className="size-5" />
        </div>
        <div className="max-w-[190px] space-y-1">
          <div className="text-[15px] font-semibold text-foreground">
            {title}
          </div>
          <p className="text-[13px] leading-6">{description}</p>
        </div>
      </div>
    </div>
  );
}
