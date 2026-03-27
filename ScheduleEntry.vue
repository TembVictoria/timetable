<template>
  <div
    class="flex flex-col gap-2 rounded-lg border-l-4 p-3 sm:flex-row sm:items-start sm:gap-4"
    :class="borderColor"
  >
    <div class="shrink-0 font-mono text-sm text-gray-600 sm:w-28">
      {{ entry.timeStart }}–{{ entry.timeEnd }}
    </div>
    <div class="min-w-0 flex-1">
      <div class="font-medium text-gray-900">
        {{ entry.subject.name }}
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-gray-600">
        <span
          v-if="lessonChip"
          class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-tight"
          :class="lessonChip.classes"
        >
          {{ lessonChip.label }}
        </span>
        <span
          v-if="controlChip"
          class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-tight"
          :class="controlChip.classes"
        >
          {{ controlChip.label }}
        </span>
        <span
          v-if="projectChip"
          class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-tight"
          :class="projectChip.classes"
        >
          {{ projectChip.label }}
        </span>
      </div>
      <div class="mt-1 flex flex-wrap items-baseline gap-x-1 text-sm text-gray-600">
        <template v-for="(t, idx) in teacherList" :key="t.id ?? t.name">
          <NuxtLink
            :to="`/teacher/${encodeURIComponent(t.name)}`"
            class="font-medium text-indigo-700 underline-offset-2 hover:text-indigo-800 hover:underline"
          >
            {{ t.name }}
          </NuxtLink>
          <span v-if="idx < teacherList.length - 1">, </span>
        </template>
        <span v-if="entry.building || entry.room"> · {{ entry.building }} {{ entry.room }}</span>
      </div>
      <div v-if="showGroup" class="mt-1 text-sm font-medium text-gray-800">
        Группа {{ entry.group.name }} ({{ entry.group.institute.code }})
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type Entry = {
  id: number | string
  lessonType: string
  controlType: string
  controlTypeProject: string
  timeStart: string
  timeEnd: string
  building: string
  room: string
  subject: { name: string }
  /** одна строка API */
  teacher?: { name: string }
  /** после merge на странице группы */
  teachers?: { id?: number, name: string }[]
  group: { name: string, institute: { code: string } }
}

const props = defineProps<{
  entry: Entry
  showGroup?: boolean
}>()

const teacherList = computed(() => {
  const e = props.entry
  if (e.teachers?.length)
    return e.teachers
  if (e.teacher?.name)
    return [e.teacher]
  return []
})

const lessonChip = computed(() => {
  const raw = props.entry.lessonType?.trim().toLowerCase() ?? ''
  if (!raw)
    return null
  const chips: Record<string, { label: string, classes: string }> = {
    лек: {
      label: 'Лек',
      classes: 'bg-sky-100 text-sky-900 ring-1 ring-inset ring-sky-200/80',
    },
    прак: {
      label: 'Прак',
      classes: 'bg-emerald-100 text-emerald-900 ring-1 ring-inset ring-emerald-200/80',
    },
    лаб: {
      label: 'Лаб',
      classes: 'bg-purple-100 text-purple-900 ring-1 ring-inset ring-purple-200/80',
    },
  }
  if (chips[raw])
    return chips[raw]
  return {
    label: props.entry.lessonType.trim(),
    classes: 'bg-gray-100 text-gray-800 ring-1 ring-inset ring-gray-200/80',
  }
})

const controlChip = computed(() => {
  const t = props.entry.controlType?.trim() ?? ''
  if (!t)
    return null
  if (t === 'Зч' || t === 'ЗчО')
    return null
  const chips: Record<string, { label: string, classes: string }> = {
    Эк: {
      label: 'Эк',
      classes: 'bg-red-100 text-red-900 ring-1 ring-inset ring-red-200/80',
    },
  }
  if (chips[t])
    return chips[t]
  return {
    label: t,
    classes: 'bg-gray-100 text-gray-800 ring-1 ring-inset ring-gray-200/80',
  }
})

const projectChip = computed(() => {
  const t = props.entry.controlTypeProject?.trim() ?? ''
  if (!t)
    return null
  const chips: Record<string, { label: string, classes: string }> = {
    КП: {
      label: 'КП',
      classes: 'bg-blue-100 text-blue-900 ring-1 ring-inset ring-blue-200/80',
    },
    КР: {
      label: 'КР',
      classes: 'bg-blue-100 text-blue-900 ring-1 ring-inset ring-blue-200/80',
    },
  }
  if (chips[t])
    return chips[t]
  return {
    label: t,
    classes: 'bg-gray-100 text-gray-800 ring-1 ring-inset ring-gray-200/80',
  }
})

const borderColor = computed(() => {
  const e = props.entry
  if (e.controlType === 'Эк')
    return 'border-red-400 bg-red-50'
  if (e.controlTypeProject)
    return 'border-blue-400 bg-blue-50'
  return 'border-gray-200 bg-white'
})
</script>
