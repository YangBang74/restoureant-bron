<script setup lang="ts">
import { computed } from 'vue'

interface DateItem {
  date: string // ISO: 2025-04-04
  label: string // Сегодня / Завтра / вторник
  display: string // 4 апреля
}

interface Props {
  dates: DateItem[]
  modelValue: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>()

const selectDate = computed({
  get: () => props.modelValue,
  set: (val: string) => emit('update:modelValue', val),
})
</script>

<template>
  <div>
    <span class="text-sm text-white/64">Дата</span>
    <ul class="space-y-1 flex items-center gap-2 mt-1">
      <button
        v-for="(item, i) in props.dates"
        :key="i"
        @click="selectDate = item.date"
        class="rounded-lg text-left py-1 px-2 text-[12px]"
        :class="selectDate === item.date ? 'bg-[#007AFF]' : 'bg-white/4'"
      >
        <p class="font-semibold">{{ item.display }}</p>
        <span>{{ item.label }}</span>
      </button>
    </ul>
  </div>
</template>
