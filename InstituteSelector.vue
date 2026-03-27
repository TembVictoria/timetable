<template>
  <section class="rounded-xl bg-white p-3 shadow-sm">
    <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="shrink-0 text-xs font-medium text-gray-500">Институт</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="inst in institutesForUi"
            :key="inst.code"
            type="button"
            :title="inst.name"
            class="rounded-full px-2.5 py-1 text-xs font-medium transition"
            :class="inst.code === modelInstitute
              ? 'bg-indigo-600 text-white'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'"
            @click="modelInstitute = inst.code"
          >
            {{ inst.code }}
          </button>
        </div>
      </div>

      <span class="hidden h-4 w-px shrink-0 bg-gray-200 sm:block" aria-hidden="true" />

      <div class="flex flex-wrap items-center gap-1.5">
        <span class="shrink-0 text-xs font-medium text-gray-500">Форма обучения</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="f in EDUCATION_FORMS"
            :key="f"
            type="button"
            class="rounded-full px-2.5 py-1 text-xs font-medium transition"
            :class="modelForm === f
              ? 'bg-indigo-600 text-white'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'"
            @click="modelForm = f"
          >
            {{ f }}
          </button>
        </div>
      </div>

      <span class="hidden h-4 w-px shrink-0 bg-gray-200 sm:block" aria-hidden="true" />

      <div class="flex flex-wrap items-center gap-1.5">
        <span class="shrink-0 text-xs font-medium text-gray-500">Уровень</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="l in EDUCATION_LEVELS"
            :key="l"
            type="button"
            class="rounded-full px-2.5 py-1 text-xs font-medium transition"
            :class="modelLevel === l
              ? 'bg-indigo-600 text-white'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'"
            @click="modelLevel = l"
          >
            {{ l }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { EDUCATION_FORMS, EDUCATION_LEVELS, INSTITUTE_OPTIONS } from '#shared/scheduleCatalog'

const props = defineProps<{
  /** Имена из БД (если есть) подмешиваются в title кнопки */
  apiInstitutes?: { code: string, name: string }[] | null
}>()

const institutesForUi = computed(() =>
  INSTITUTE_OPTIONS.map((o) => ({
    code: o.code,
    name: props.apiInstitutes?.find(a => a.code === o.code)?.name ?? o.name,
  })),
)

const modelInstitute = defineModel<string | null>('institute', { default: null })
const modelForm = defineModel<string>('form', { default: 'заочная' })
const modelLevel = defineModel<string>('level', { default: 'бакалавриат' })
</script>
