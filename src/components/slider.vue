<template>
  <div class="silder">
    <div class="track-container" ref="trackContainerRef" @mousedown="onTrackMouseDown">
      <div class="track">
        <div class="thumb-container" :style="{ left: `${left}%` }">
          <div class="thumb thumb-full">
            <div class="input-container">
              <input ref="range" type="range" :value="inputValue" :min="min" :max="max" :step="step" />
            </div>
          </div>
        </div>
      </div>
      <div class="background">
        <div class="background-container" :style="{ '--from': `${left}%` }"></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = defineProps({
  max: { type: Number, default: 100 },
  min: { type: Number, default: 0 },
  step: { type: Number, default: 1 },
  value: { type: Number, default: 0 },
  amplitude: { type: Number, default: 1 }
});

const emit = defineEmits(['updateValue']);
const range = ref();
const trackContainerRef = ref<HTMLElement | null>(null);
const left = ref(0);
const inputValue = ref<number>(Number(props.value ?? 0));

function getDecimals(step: number): number {
  if (!step || Number.isInteger(step)) return 0;
  const str = step.toString();
  const dotIdx = str.indexOf('.');
  return dotIdx >= 0 ? Math.min(4, str.length - dotIdx - 1) : 2;
}

function quantizeAndClamp(raw: number): number {
  const minVal = props.min ?? 0;
  const maxVal = props.max ?? 100;
  const stepVal = props.step || 0.01;
  const decimals = getDecimals(stepVal);
  const stepped = minVal + Math.round((raw - minVal) / stepVal) * stepVal;
  const clamped = Math.min(maxVal, Math.max(minVal, stepped));
  return Number(clamped.toFixed(decimals));
}

function syncThumbPosition(val: number): void {
  const minVal = props.min ?? 0;
  const maxVal = props.max ?? 100;
  const span = Math.max(1e-8, maxVal - minVal);
  const pct = Math.min(1, Math.max(0, (val - minVal) / span));
  left.value = Number((pct * 100).toFixed(3));
}

watch(
  () => props.value,
  (newVal) => {
    if (typeof newVal === 'number' && !Number.isNaN(newVal)) {
      inputValue.value = newVal;
      syncThumbPosition(newVal);
    }
  }
);

function updateFromPointerX(clientX: number): void {
  const el = trackContainerRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const pad = 8;
  const usableWidth = Math.max(1, rect.width - pad * 2);
  const ratio = Math.min(1, Math.max(0, (clientX - (rect.left + pad)) / usableWidth));
  const minVal = props.min ?? 0;
  const maxVal = props.max ?? 100;
  const nextVal = quantizeAndClamp(minVal + ratio * (maxVal - minVal));
  if (nextVal !== inputValue.value) {
    inputValue.value = nextVal;
    syncThumbPosition(nextVal);
    emit('updateValue', nextVal);
  }
}

const onTrackMouseDown = (event: MouseEvent) => {
  event.preventDefault();
  updateFromPointerX(event.clientX);

  const onMove = (moveEvt: MouseEvent) => {
    updateFromPointerX(moveEvt.clientX);
  };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
};

onMounted(() => {
  inputValue.value = Number(props.value ?? 0);
  syncThumbPosition(inputValue.value);
});
</script>
<style scoped lang="scss">
.track-container {
  --size-2: 16px;
  position: relative;
  z-index: 3;
  height: 24px;
  touch-action: none;
  width: 100%;
  border-radius: var(--radius-1);
  cursor: ew-resize;
}
.track {
  --size-2: 16px;
  position: relative;
  margin: 0 calc(var(--size-2) * 0.5);
  width: calc(100% - var(--size-2));
  height: 100%;
}
.thumb-container {
  --size-2: 16px;
  position: absolute;
  top: 0;
  bottom: 0;
  width: var(--size-2);
  z-index: 4;
  transform: translate(-50%);
}
.thumb {
  --size-2: 16px;
  background-color: transparent;
  width: var(--size-2);
  border-radius: var(--radius-1);
  position: absolute;
  top: 0;
  bottom: 0;
  border: 2px solid white;
  box-shadow: 0 0 2px #0006;
}
.thumb-full {
  border: none;
  background-color: var(--color-input-range-slider);
  &:hover {
    background-color: #787878;
  }
}
.input-container {
  border: 0px;
  clip: rect(0px, 0px, 0px, 0px);
  clip-path: inset(50%);
  height: 1px;
  margin: 0px -1px -1px 0px;
  overflow: hidden;
  padding: 0px;
  position: absolute;
  width: 1px;
  white-space: nowrap;
}
.background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  .background-container {
    border-radius: var(--radius-1);
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 1;
    pointer-events: none;
    background: var(--color-aplha-05);
    --from: 0%;
    --to: 100%;
    &:before,
    &:after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: var(--radius-1);
    }
    &:after {
      z-index: 2;
      background: linear-gradient(
        to right,
        rgba(37, 137, 255, 0.25) var(--from),
        rgba(255, 255, 255, 0) var(--from),
        rgba(255, 255, 255, 0) 100%
      );
    }
  }
}
</style>
