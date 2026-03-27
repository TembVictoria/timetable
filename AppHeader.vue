<template>
  <header class="border-b border-gray-200 bg-white shadow-sm">
    <div class="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div class="flex min-w-0 items-center gap-4">
        <img
          src="/logo.png"
          alt="Логотип ВШПМ"
          class="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
          width="48"
          height="48"
        >
        <div class="min-w-0">
          <h1 class="text-base font-bold leading-snug text-gray-900 sm:text-lg lg:text-xl">
            Высшая школа печати и медиатехнологий
          </h1>
          <!-- Фиксированная высота строки под подзаголовок — без скачка при смене страницы / догрузке данных -->
          <div class="mt-1 min-h-[1.375rem] sm:min-h-6">
            <p v-if="subtitle" class="text-sm leading-relaxed text-gray-600">
              {{ subtitle }}
            </p>
          </div>
        </div>
      </div>

      <nav
        class="flex shrink-0 flex-wrap gap-2 border-t border-gray-200 pt-3 lg:border-t-0 lg:pt-0"
        aria-label="Разделы сайта"
      >
        <NuxtLink
          to="/"
          class="rounded-full px-3.5 py-1.5 text-sm font-medium transition"
          :class="groupsActive
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
        >
          Группы
        </NuxtLink>
        <NuxtLink
          to="/teachers"
          class="rounded-full px-3.5 py-1.5 text-sm font-medium transition"
          :class="teachersActive
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
        >
          Преподаватели
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  subtitle?: string
}>()

const route = useRoute()

const groupsActive = computed(
  () => route.path === '/' || route.path.startsWith('/schedule'),
)

const teachersActive = computed(
  () => route.path.startsWith('/teachers') || route.path.startsWith('/teacher'),
)
</script>
