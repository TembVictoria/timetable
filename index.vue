<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />
    <main class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div class="rounded-xl bg-white p-4 shadow-sm">
        <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
          <label class="text-sm font-medium text-gray-700" for="teachers-search">
            Поиск по имени
          </label>
          <p v-if="!pending && teachers?.length" class="text-xs text-gray-500">
            <template v-if="localSearch.trim()">
              Найдено: {{ filteredTeachers.length }} из {{ teachers.length }}
            </template>
            <template v-else>
              Всего: {{ teachers.length }}
            </template>
          </p>
        </div>
        <input
          id="teachers-search"
          v-model="localSearch"
          type="search"
          placeholder="Фамилия, имя или отчество"
          class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          autocomplete="off"
        >
      </div>

      <div v-if="pending" class="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
        Загрузка…
      </div>

      <p v-else-if="teachers && teachers.length === 0" class="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
        В базе нет преподавателей.
      </p>

      <template v-else-if="teachers?.length">
        <div v-if="emptyFiltered" class="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
          <p>Ничего не найдено по запросу «{{ localSearch.trim() }}».</p>
          <button
            type="button"
            class="mt-4 rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            @click="localSearch = ''"
          >
            Сбросить поиск
          </button>
        </div>

        <div v-else class="space-y-8">
          <div v-for="block in groupedTeachers" :key="block.letter">
            <h2 class="mb-3 text-lg font-bold text-gray-900">
              {{ block.letter }}
            </h2>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <NuxtLink
                v-for="t in block.teachers"
                :key="t.id"
                :to="`/teacher/${encodeURIComponent(t.name)}`"
                class="flex flex-col items-center justify-center gap-0.5 rounded-lg border border-gray-200 bg-white px-4 py-3 text-center text-sm font-medium text-gray-900 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
              >
                <span class="line-clamp-2">{{ t.name }}</span>
                <span class="line-clamp-2 text-xs font-normal text-gray-500">{{ t.position }}</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
type TeacherRow = { id: number, name: string, position: string }

const localSearch = ref('')

const { data: teachers, pending } = await useFetch<TeacherRow[]>('/api/teachers', {
  query: { take: 5000 },
})

const filteredTeachers = computed(() => {
  const list = teachers.value ?? []
  const q = localSearch.value.trim().toLowerCase()
  if (!q)
    return list
  return list.filter(t => t.name.toLowerCase().includes(q))
})

function groupLetter(name: string): string {
  const first = name.trim()[0]
  if (!first)
    return 'Другое'
  if (/[А-ЯЁA-Za-zЁа-яё]/u.test(first))
    return first.toLocaleUpperCase('ru-RU')
  return 'Другое'
}

const groupedTeachers = computed(() => {
  const list = filteredTeachers.value
  const map = new Map<string, TeacherRow[]>()
  for (const t of list) {
    const key = groupLetter(t.name)
    if (!map.has(key))
      map.set(key, [])
    map.get(key)!.push(t)
  }
  for (const arr of map.values())
    arr.sort((a, b) => a.name.localeCompare(b.name, 'ru'))

  const keys = [...map.keys()].sort((a, b) => {
    if (a === 'Другое')
      return 1
    if (b === 'Другое')
      return -1
    return a.localeCompare(b, 'ru', { sensitivity: 'base' })
  })
  return keys.map(letter => ({ letter, teachers: map.get(letter)! }))
})

const emptyFiltered = computed(() => {
  const list = teachers.value
  if (!list?.length)
    return false
  return filteredTeachers.value.length === 0 && localSearch.value.trim().length > 0
})
</script>
