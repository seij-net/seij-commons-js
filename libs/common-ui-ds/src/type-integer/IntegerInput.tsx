import { Input } from "@fluentui/react-components";
import { useState } from "react";

/**
 * Text input that only accepts an integer. A number input would not do: it hides the typed
 * text while it is not a valid number, so a comma or a dot cannot be refused.
 *
 * A text with anything else than digits and a leading minus is refused as a whole. Removing
 * only the comma of a pasted "2,5" would silently give 25.
 */
export function IntegerInput({
  className,
  value,
  onChange,
}: {
  className?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  /** Keeps what has no value yet, such as a minus alone. */
  const [text, setText] = useState(value?.toString() ?? "");

  const handleChange = (input: string) => {
    // Spaces separate thousands: "1 000".
    const nextText = input.replace(/\s/g, "");
    if (!/^-?\d*$/.test(nextText)) return;
    setText(nextText);
    // Adding 0 turns -0 into 0.
    onChange(/\d/.test(nextText) ? Number(nextText) + 0 : undefined);
  };

  return <Input size="small" className={className} value={text} onChange={(_, data) => handleChange(data.value)} />;
}
