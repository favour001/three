<template>
    <div class="main">
      <v-app>
        <canvas-container></canvas-container>
        <tool-header></tool-header>
        <left-side></left-side>
        <right-side></right-side>
      </v-app>
    </div>
</template>
<script setup lang="ts">
import ToolHeader from "./toolheader/index.vue"
import LeftSide from "./leftSide/index.vue";
import RightSide from "./rightSide/index.vue";
import CanvasContainer from './canvasContainer/index.vue'
</script>
<style scoped lang="scss">

</style>