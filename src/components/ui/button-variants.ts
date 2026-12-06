import { cva, type VariantProps } from "class-variance-authority"

const buttonStyles = cva(
  "[--button-border:color-mix(in_srgb,var(--button-ink)_55%,var(--card))] [--button-edge:color-mix(in_srgb,var(--button-ink)_24%,var(--card))] [--button-hover:color-mix(in_srgb,var(--button-ink)_10%,var(--card))] inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity] motion-safe:transition-[color,background-color,border-color,box-shadow,opacity,scale] motion-safe:enabled:active:scale-[.98] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--button-glyph,var(--ds-icon-inline))]",
  {
    variants: {
      variant: {
        solid: "bg-(--button-fill) text-(--button-on-fill) hover:brightness-95",
        bordered: "border border-(--button-border) bg-transparent text-(--button-ink) hover:bg-(--button-hover)",
        ghost: "border border-(--button-edge) bg-transparent text-(--button-ink) hover:border-(--button-border) hover:bg-(--button-hover)",
      },
      tone: {
        primary: "[--button-fill:var(--primary)] [--button-on-fill:var(--primary-foreground)] [--button-ink:var(--accent-foreground)]",
        secondary: "[--button-fill:var(--ds-brand-secondary,var(--secondary))] [--button-on-fill:var(--ds-brand-on-secondary,var(--foreground))] [--button-ink:var(--foreground)]",
        success: "[--button-fill:var(--success-fill)] [--button-on-fill:var(--success-foreground)] [--button-ink:var(--success)]",
        warning: "[--button-fill:var(--warning-fill)] [--button-on-fill:var(--warning-foreground)] [--button-ink:var(--warning)]",
        danger: "[--button-fill:var(--danger-fill)] [--button-on-fill:var(--danger-foreground)] [--button-ink:var(--danger)]",
        info: "[--button-fill:var(--info-fill)] [--button-on-fill:var(--info-foreground)] [--button-ink:var(--info)]",
      },
      size: {
        md: "h-9 px-4 py-2 has-[>svg]:px-3",
        xl: "h-12 gap-2.5 px-7 text-base has-[>svg]:px-5",
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [--button-glyph:var(--ds-icon-compact)]",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [--button-glyph:var(--ds-icon-compact)]",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        "icon-touch": "size-icon-target [--button-glyph:var(--ds-icon-control)]",
        "icon-xl": "size-12 [--button-glyph:var(--ds-icon-control)]",
      },
    },
    defaultVariants: {
      variant: "solid",
      tone: "primary",
      size: "default",
    },
  }
)

export type StyleVariants = VariantProps<typeof buttonStyles>
export type ButtonTone = NonNullable<StyleVariants["tone"]>
export type ButtonVariant = NonNullable<StyleVariants["variant"]> | "default" | "outline" | "secondary" | "destructive"
export type ButtonStyleOptions = Omit<NonNullable<Parameters<typeof buttonStyles>[0]>, "variant"> & { variant?: ButtonVariant | null }

export const buttonDefaults = {
  default: { variant: 'solid', tone: 'primary' },
  solid: { variant: 'solid', tone: 'primary' },
  bordered: { variant: 'bordered', tone: 'primary' },
  ghost: { variant: 'ghost', tone: 'secondary' },
  outline: { variant: 'bordered', tone: 'secondary' },
  secondary: { variant: 'solid', tone: 'secondary' },
  destructive: { variant: 'solid', tone: 'danger' },
} as const satisfies Record<ButtonVariant, Pick<StyleVariants, 'variant' | 'tone'>>

export function buttonVariants({ variant, tone, size, ...classes }: ButtonStyleOptions = {}) {
  const defaults = buttonDefaults[variant ?? 'default']
  return buttonStyles({ variant: defaults.variant, tone: tone ?? defaults.tone, size, className: classes.className ?? classes.class })
}
