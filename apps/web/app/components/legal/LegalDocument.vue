<!-- apps/web/app/components/legal/LegalDocument.vue -->
<template>
  <article
    class="mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-8"
  >
    <h1 class="text-lg font-bold text-primary">{{ title }}</h1>

    <div class="flex flex-col gap-6 text-sm leading-relaxed text-secondary">
      <slot />
    </div>

    <NuxtLink
      :to="localePath('/')"
      class="text-sm font-semibold text-brand hover:underline"
    >
      {{ $t("nav.home") }}
    </NuxtLink>
  </article>
</template>
<script setup lang="ts">
/**
 * The shell for a legal page: /privacy and /terms. A column of prose that is
 * read left to right, not the short centred card of the auth layout.
 *
 * It replaced LegalPlaceholder, which was removed with the last page that
 * needed it (#403).
 */
defineProps<{ title: string }>();
const localePath = useLocalePath();
</script>
