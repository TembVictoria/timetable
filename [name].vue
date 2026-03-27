<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader :subtitle="`Преподаватель: ${decodedName}`" />
    <main class="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <NuxtLink to="/" class="inline-block text-sm font-medium text-indigo-700 hover:text-indigo-800 hover:underline">
        ← Назад к списку групп
      </NuxtLink>

      <h2 class="text-2xl font-bold text-gray-900">
        {{ decodedName }}
      </h2>

      <div v-if="pending" class="text-gray-600">
        Загрузка…
      </div>
      <div v-else-if="!scheduleByDays.length" class="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
        Нет занятий в базе для этого преподавателя.
      </div>
      <div v-else class="space-y-6">
        <DaySchedule
          v-for="day in scheduleByDays"
          :key="day.dateKey"
          :date="day.date"
          :entries="day.entries"
          show-group
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const encoded = computed(() => String(route.params.name ?? ''))
const decodedName = computed(() => {
  try {
    return decodeURIComponent(encoded.value)
  }
  catch {
    return encoded.value
  }
})

const { data: entries, pending } = await useFetch(
  () => `/api/teacher/${encodeURIComponent(decodedName.value)}`,
  { watch: [decodedName] },
)

type Entry = {
  id: number
  date: string | null
}

const scheduleByDays = computed(() => {
  const list = (entries.value ?? []) as Entry[]
  const map = new Map<string, { dateKey: string, date: string | null, entries: Entry[] }>()
  for (const entry of list) {
    const dateKey = entry.date
      ? String(entry.date).slice(0, 10)
      : 'no-date'
    if (!map.has(dateKey)) {
      map.set(dateKey, { dateKey, date: entry.date, entries: [] })
    }
    map.get(dateKey)!.entries.push(entry)
  }
  return [...map.values()].sort((a, b) => {
    if (a.dateKey === 'no-date')
      return 1
    if (b.dateKey === 'no-date')
      return -1
    return a.dateKey.localeCompare(b.dateKey)
  })
})
</script>
