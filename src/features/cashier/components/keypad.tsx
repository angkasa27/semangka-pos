import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type KeypadProps = {
  onKeyPress: (key: string) => void;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
};

const keypadKeys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "C"];

export function CashierKeypad({
  onKeyPress,
  disabled = false,
  className,
  buttonClassName,
}: KeypadProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {keypadKeys.map((key) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          size="touch"
          disabled={disabled}
          onClick={() => onKeyPress(key)}
          className={cn(
            "rounded-lg border-border/85 bg-background/94 text-[1.05rem] font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.82)] hover:bg-muted/72 active:bg-muted/90 disabled:border-border/70 disabled:bg-muted/55 disabled:text-muted-foreground",
            key === "C" && "font-bold",
            buttonClassName,
          )}
        >
          {key}
        </Button>
      ))}
    </div>
  );
}

export { CashierKeypad as Keypad };
