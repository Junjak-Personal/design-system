import * as React from "react"
import { buttonVariants, buttonDefaults, type ButtonTone, type StyleVariants, type ButtonVariant } from './button-variants'
export type { ButtonTone } from './button-variants'
import { Slot } from "@radix-ui/react-slot"

import { cn } from "../../lib/utils"

type ButtonProps = React.ComponentProps<"button"> & { asChild?: boolean; tone?: ButtonTone } & (
  | { variant: "ghost"; size: Extract<NonNullable<StyleVariants["size"]>, `icon${string}`>; "aria-label": string }
  | { variant?: Exclude<ButtonVariant, "ghost"> | null; size?: StyleVariants["size"] }
)

function Button({
  className,
  variant = "default",
  size = "default",
  tone,
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      type={asChild ? type : type ?? "button"}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-tone={tone ?? buttonDefaults[variant ?? 'default'].tone}
      className={cn(buttonVariants({ variant, tone, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
