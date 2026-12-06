<script setup lang="ts">
import { Primitive } from 'reka-ui'
import { buttonDefaults, buttonVariants, type ButtonStyleOptions } from './button-variants'
withDefaults(defineProps<{
  variant?: ButtonStyleOptions['variant']
  size?: ButtonStyleOptions['size']
  tone?: ButtonStyleOptions['tone']
  asChild?: boolean
  type?: 'submit' | 'button' | 'reset'
}>(), { variant: 'default', size: 'default' })
</script>
<template>
  <Primitive as="button" :as-child="asChild" :type="type ?? (asChild ? undefined : 'button')" data-slot="button"
    data-testid="button-action-activate" :data-variant="variant" :data-size="size"
    :data-tone="tone ?? buttonDefaults[variant ?? 'default'].tone" :class="buttonVariants({ variant, tone, size })">
    <slot />
  </Primitive>
</template>
