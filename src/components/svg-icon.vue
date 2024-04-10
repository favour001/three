<template>
  <svg
      aria-hidden="false"
      class="svg-icon"
      :style="'width:' + size + ';height:' + size"
  >
    <use :xlink:href="symbolId" />
  </svg>
</template>
<script setup lang="ts">
import { computed } from "vue";
const props = defineProps({
  prefix: {
    type: String,
    default: "icon",
  },
  name: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: "15px",
  },
});
const symbolId = computed(() => `#${props.prefix}-${props.name}`);
</script>
<style scoped lang="scss">
.svg-icon{
  fill: #fff;
  outline: none;
}
</style>