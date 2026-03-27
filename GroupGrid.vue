<template>
  <div v-if="!groups?.length" class="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
    Нет групп по выбранным условиям.
  </div>
  <div v-else class="space-y-8">
    <div v-for="block in groupedByInstitute" :key="block.code">
      <h2 class="mb-3 text-lg font-bold text-gray-900">
        {{ block.name }}
      </h2>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="group in block.groups"
          :key="group.id"
          :to="`/schedule/${encodeURIComponent(group.name)}`"
          class="rounded-lg border border-gray-200 bg-white py-3 text-center text-sm font-medium text-gray-900 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
        >
          {{ group.name }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type Institute = { id: number, code: string, name: string }
type Group = {
  id: number
  name: string
  institute: Institute
}

const props = defineProps<{
  groups: Group[]
}>()

const groupedByInstitute = computed(() => {
  const map = new Map<string, { code: string, name: string, groups: Group[] }>()
  for (const group of props.groups ?? []) {
    const code = group.institute.code
    if (!map.has(code)) {
      map.set(code, {
        code,
        name: group.institute.name,
        groups: [],
      })
    }
    map.get(code)!.groups.push(group)
  }
  return [...map.values()]
})
</script>
