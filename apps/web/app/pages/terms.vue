<!-- apps/web/app/pages/terms.vue -->
<!-- Real terms since #403. The registration checkbox already required
     agreement to this page while it said "under construction", so the app
     asked for assent to nothing. Short and specific to what this is: a free
     student project with no payments. Not legal advice.

     Sections are written out rather than looped, for the same reason as
     privacy.vue: every key stays greppable. -->
<template>
  <LegalDocument :title="$t('legal.terms')">
    <p>{{ $t("legal.termsNote.intro") }}</p>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.service.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.service.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.availability.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.availability.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.account.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.account.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.use.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.use.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.liability.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.liability.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.changes.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.changes.body") }}</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-primary">
        {{ $t("legal.termsNote.contact.heading") }}
      </h2>
      <p>{{ $t("legal.termsNote.contact.body") }}</p>
    </section>

    <p class="text-xs">{{ $t("legal.termsNote.updated") }}</p>
  </LegalDocument>
</template>
