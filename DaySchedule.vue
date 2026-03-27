<template>
  <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <h3 class="mb-3 text-lg font-semibold text-gray-900">
      {{ formatDate(date) }}
    </h3>
    <div class="space-y-3">
      <ScheduleEntry
        v-for="entry in entries"
        :key="entry.id"
        :entry="entry"
        :show-group="showGroup"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  date: string | null
  entries: unknown[]
  showGroup?: boolean
}>()

function formatDate(dateStr: string | null) {
  if (!dateStr)
    return 'Дата не указана'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime()))
    return String(dateStr)
  const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
  return `${days[d.getDay()]}, ${d.toLocaleDateString('ru-RU')}`
}
</script>
