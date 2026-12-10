<template>
  <div class="radio">
    <label
      class="radio-container"
      :class="{ 'radio-container-selected': inputValue === item.value }"
      v-for="item in options"
      :key="String(item.value)"
      @click.prevent="selectOption(item.value)"
    >
      <span>{{ item.label }}</span>
    </label>
  </div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps({
  name: String,
  value: Boolean,
  options: Array<any>
});

const inputValue = ref(props.value);
const emit = defineEmits(['updateValue']);

watch(
  () => props.value,
  (newVal) => {
    inputValue.value = newVal;
  }
);

const selectOption = (val: boolean) => {
  if (inputValue.value === val) return;
  inputValue.value = val;
  emit('updateValue', { value: val });
};
</script>
<style scoped lang="scss">
.radio {
  display: flex;
  gap: var(--space-1);
  width: 100%;
}
.radio-container {
  padding: var(--space-1) var(--space-2);
  height: 24px;
  background: var(--color-aplha-05);
  border-radius: var(--radius-1);
  color: var(--color-aplha-6);
  line-height: 1rem;
  position: relative;
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.15s ease;
  &:hover {
    background: var(--color-aplha-09);
  }
}
.radio-container-selected {
  background-color: var(--color-blue);
  color: #fff;
  &:hover {
    background-color: var(--color-blue);
    cursor: default;
  }
}
</style>
