<template>
  <div class="object3d">
    <div class="panel-container" v-for="(item,key) in property.list" >
      <div class="panel-header" v-if="item.name">
        <div class="container">
          <div class="title">{{ item.name }}</div>
          <div class="attachment">
            <div class="attachment-container"></div>
            <div class="attachment-container"></div>
          </div>
        </div>
      </div>
      <div class="item">
        <div class="panel-lr" v-for="formItem in item.form">
          <div class="container">
            <div class="panel-lr-label">{{ formItem.name }}</div>
            <div class="right-sider">
              <div v-for="items in formItem.items" :class="[items.className]" :style="items.style" v-if="formItem.type == 'multipart'">

                <v-menu
                    class="open-color-picker"
                    :close-on-content-click="false"
                    location="bottom"
                    v-if="items.type == 'colorpicker'"
                >
                  <template v-slot:activator="{ props }">
                    <div class="color-square" :style="{'--color':items.value}" v-bind="props"></div>
                  </template>
                  <v-color-picker class="color-picker" v-model="items.value" :modes="items.modes" elevation="0" width="206" @update:modelValue="updateColor"></v-color-picker>
                </v-menu>
                <a-input class="panel-input" v-model:value="items.value" :bordered="false" size="small" @focus="inputfocus" @blur="inputblur($event,item)" v-if="items.type == 'input'" />
                <custom-input-number v-model:value="items.value" :min="items.min" :max="items.max" :step="items.step" :prefix="items.prefix" @updateValue="updateNumber($event,formItem)" v-if="items.type == 'inputnumber'"></custom-input-number>
                <slider :max="items.max" :min="items.min" :step="items.step" v-model:value="items.value" @updateValue="updateSlider($event,item)" v-if="items.type == 'slider'"></slider>
              </div>
              <a-select
                  v-model:value="formItem.value"
                  :options="formItem.options"
                  size="small"
                  :bordered="false"
                  class="panel-select"
                  popupClassName="select-options"
                  defaultActiveFirstOption
                  v-if="formItem.type == 'select'"
              >
                <template #suffixIcon><SvgIcon name="chevrondown" /></template>
              </a-select>
              <custom-radio v-if="formItem.type == 'radio'" v-model:value="formItem.value" :options="formItem.options" :name="formItem.name" @updateValue="updateRadio($event,item)"></custom-radio>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">

import {onMounted} from "vue";
import CustomInputNumber from "@/components/inputNumber.vue";
// import {lightProperty, object3dProperty} from "@/three/attribute/class";
import global from "@/utils/global.ts";
import Slider from "@/components/slider.vue";
import SvgIcon from "@/components/svg-icon.vue";
import CustomRadio from "@/components/radio.vue";

const props = defineProps<{
  property:any
}>()

const updateNumber = (res,item) => {
  // console.log(res,item)

  // switch (item.field) {
  //   case 'position':
  //     object3dProperty.updateNumber(res,item.field)
  //     break;
  // }
}

const updateRadio = (res,item) => {
  let { value } = res

}
// const updateObject3d = (res) => {
//   object3dProperty.setValue(global.chooseModel,res)
// }
onMounted(() => {
  // console.log(props.property)
})
</script>

<style scoped lang="scss">

</style>