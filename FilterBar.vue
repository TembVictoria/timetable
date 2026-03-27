<template>
  <div class="flex w-full flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
    <select
      v-model="course"
      class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 sm:w-auto"
    >
      <option value="">
        Курс
      </option>
      <option v-for="c in courses" :key="c" :value="String(c)">
        {{ c }} курс
      </option>
    </select>

    <input
      v-model="groupSearch"
      type="search"
      placeholder="Номер группы"
      class="min-w-0 w-full flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
    >

    <button
      type="button"
      class="shrink-0 rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
      @click="clearFilters"
    >
      Очистить
    </button>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  filter: [payload: { course: string, search: string }]
}>()

const courses = [1, 2, 3, 4, 5]
const course = ref('')
const groupSearch = ref('')

function emitFilters() {
  emit('filter', {
    course: course.value,
    search: groupSearch.value,
  })
}

watch([course, groupSearch], emitFilters)

function clearFilters() {
  course.value = ''
  groupSearch.value = ''
}

onMounted(() => emitFilters())
</script>
