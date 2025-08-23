<script setup lang="ts">
import { computed } from 'vue'
interface Props {
  zones: string[]
  modelValue: string[]
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', val: string[]): void
  (e: 'toggle', zone: string): void
}>()

const selectZone = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const toggle = (zone: string) => emit('toggle', zone)
</script>

<template>
  <div>
    <span class="text-sm text-white/64">Отображаемые зоны</span>
    <ul class="space-y-1 flex items-center gap-2 mt-1">
      <button
        v-for="zone in props.zones"
        :key="zone"
        @click="toggle(zone)"
        class="rounded-lg text-left py-1 px-2 text-[12px]"
        :class="selectZone.includes(zone) ? 'bg-[#007AFF]' : 'bg-white/4'"
      >
        <p class="font-semibold">{{ zone }}</p>
      </button>
    </ul>
  </div>
</template>
