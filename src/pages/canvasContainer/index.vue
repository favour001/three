<template>
  <div id="box" class="content"></div>
  <div id="viewhelper">
    <div class="view-container">
      <div class="viewbg"></div>
      <div class="view-content"></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted } from "vue";
import run from "@/js/run.ts"
onMounted(() => {
  const container = document.getElementById("box") as HTMLElement;
  const viewContainer = document.getElementsByClassName('view-content')[0] as HTMLElement;
  run(container,viewContainer);
})
</script>

<style lang="scss">
#box{
  canvas{
    background-size: 24px 24px;
    background-image: url("../../assets/image/background_aplha.png");
    background-repeat: repeat;
  }
}
#viewhelper{
  position: absolute;
  bottom: 16px;
  left: 50%;
  width: 72px;
  height: 72px;
  margin-left: -36px;
  z-index: 2;
}
.view-container {
  position: relative;
}
.viewbg{
  position: absolute;
  width: 100%;
  height: 100%;
  border: 1px solid rgba(255,255,255,.05);
  border-radius: 9999999px;
  background: #1e1f22b3;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  z-index: -1;

}


</style>