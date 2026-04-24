import { cn } from "@/lib/utils";

type KeypadProps = {
  onKeyPress: (key: string) => void;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
};

const keypadKeys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "C"];

export function Keypad({
  onKeyPress,
  disabled = false,
  className,
  buttonClassName,
}: KeypadProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {keypadKeys.map((key) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => onKeyPress(key)}
          className={cn(buttonClassName)}
        >
          {key}
        </button>
      ))}
    </div>
  );
}
