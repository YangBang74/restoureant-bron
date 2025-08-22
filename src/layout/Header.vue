<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { ref } from 'vue'
const searchQuery = ref<string>('')
</script>
<template>
  <header class="flex items-center justify-between md:px-5 px-2.5 bg-white/8 py-4">
    <a href="/" class="font-semibold text-sm">AIRESTO | Супра</a>
    <div class="flex items-center justify-end gap-1.5">
      <div class="relative">
        <Icon class="absolute left-3 top-1/2 -translate-y-1/2" icon="tabler:search" />
        <input
          class="focus:outline-0 bg-[#1B1B1D] border border-white/16 rounded-lg py-1.5 pl-9 text-sm"
          type="text"
          name="search"
          placeholder="⌘+Л поиск по имени"
          v-model="searchQuery"
        />
      </div>
      <button type="button" class="bg-white/8 p-1.5 rounded-sm">
        <Icon icon="prime:sun" />
      </button>
      <button
        type="button"
        class="bg-white/8 p-1.5 rounded-sm text-[0.6875rem] gap-1 flex items-center"
      >
        <Icon icon="mdi:logout" width="16" height="16" />
        Выйти
      </button>
    </div>
  </header>
</template>
