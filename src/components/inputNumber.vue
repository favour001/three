<template>
  <div class="custom-input-number">
    <div class="custom-input-label">
      <div
        ref="label"
        :style="{ display: disabled ? 'none' : 'block' }"
        :class="{ 'small-drag-handle': !prefix, 'drag-handle': prefix }"
        @mousedown="mousedown"
      >
        {{ prefix }}
      </div>
    </div>
    <input
      type="text"
      ref="inputnumber"
      :disabled="disabled"
      class="custom-input"
      :class="{ 'padding-16left-4right': prefix }"
      v-model="inputValue"
      @click="onclick"
      @blur="onBlur"
      @keydown.enter="commitInput"
      @keydown.down.prevent="decrease"
      @keydown.up.prevent="increase"
      @change="commitInput"
    />
  </div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps({
  prefix: String,
  value: null,
  disabled: Boolean,
  min: Number,
  max: Number,
  step: { type: Number, default: 1 }
});

const emit = defineEmits(['updateValue']);
const inputValue = ref<any>(props.value);
const label = ref();
const inputnumber = ref();
let lastX: number | null = null;
let isFocused = false;
let isSelected = false;

function getDecimals(step: number): number {
  if (!step || Number.isInteger(step)) return 0;
  const str = step.toString();
  const dotIdx = str.indexOf('.');
  return dotIdx >= 0 ? Math.min(4, str.length - dotIdx - 1) : 2;
}

function clampAndFormat(val: number): number {
  let v = val;
  if (props.max !== undefined && v > props.max) v = props.max;
  if (props.min !== undefined && v < props.min) v = props.min;
  return Number(v.toFixed(getDecimals(props.step || 0.01)));
}

watch(
  () => props.value,
  (newVal) => {
    if (!isFocused) {
      inputValue.value = newVal;
    }
  }
);

const emitNumeric = (val: number) => {
  const clean = clampAndFormat(val);
  inputValue.value = clean;
  emit('updateValue', clean);
};

const mousedown = (event: MouseEvent) => {
  event.preventDefault();
  lastX = event.clientX;
  const onMove = (e: MouseEvent) => {
    if (lastX === null) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    const cur = parseFloat(String(inputValue.value)) || 0;
    emitNumeric(cur + dx * (props.step || 1));
  };
  const onUp = () => {
    lastX = null;
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
};

const onclick = () => {
  if (!isFocused) {
    inputnumber.value?.select();
    isSelected = true;
  } else if (isSelected) {
    inputnumber.value?.setSelectionRange(0, 0);
    isSelected = false;
  }
  isFocused = true;
};

const commitInput = () => {
  const parsed = parseFloat(String(inputValue.value));
  if (!Number.isNaN(parsed)) {
    emitNumeric(parsed);
  } else {
    inputValue.value = props.value;
  }
};

const onBlur = () => {
  isFocused = false;
  commitInput();
};

function increase() {
  const cur = parseFloat(String(inputValue.value)) || 0;
  emitNumeric(cur + (props.step || 1));
}

function decrease() {
  const cur = parseFloat(String(inputValue.value)) || 0;
  emitNumeric(cur - (props.step || 1));
}
</script>
<style scoped lang="scss">
.custom-input-number {
  position: relative;
  width: 100%;
  color: var(--color-aplha-8);
}
.small-drag-handle {
  width: 8px;
  height: 100%;
}
.drag-handle {
  width: 20px;
  padding: 4px 0;
  line-height: 1rem;
  text-align: center;
  color: rgb(43, 153, 255);
  -webkit-user-select: none;
  user-select: none;
  opacity: 0.6;
  text-transform: capitalize;
}
.custom-input-label {
  position: absolute;
  top: 0;
  cursor: ew-resize;
  user-select: none;
  height: 100%;
}
.custom-input {
  appearance: none;
  padding: 4px 6px;
  width: 100%;
  outline: none;
  background: var(--color-aplha-05);
  border-radius: 8px;
  color: var(--color-aplha-7);
  font-size: 11px;
  line-height: 1rem;
  cursor: default;
  &:not([disabled]):hover {
    background-color: var(--color-aplha-09);
  }
}
.custom-input.padding-16left-4right {
  padding-left: 16px;
  padding-right: 4px;
}
</style>
