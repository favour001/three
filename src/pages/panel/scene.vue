<template>
  <a-config-provider :theme="{ algorithm: theme.darkAlgorithm }">
    <div class="scene">
      <div class="panel-container no-background-color outer-container">
        <div class="panel-header">
          <div class="container">
            <div class="title">{{ property.title }}</div>
            <div class="attachment">
              <div class="attachment-container"></div>
              <div class="attachment-container"></div>
            </div>
          </div>
        </div>
        <div class="item">
          <div class="item-container extra-panel-children" v-if="property.form && property.form.length">
            <div class="panel-lr" v-for="formItem in property.form" :key="formItem.code">
              <div class="container">
                <div class="panel-lr-label" :title="formItem.name">{{ formItem.name }}</div>
                <div class="right-sider">
                  <template v-if="formItem.type == 'multipart'">
                    <div
                      v-for="(items, idx) in formItem.items"
                      :key="`${items.code}_${idx}`"
                      :class="[items.className]"
                      :style="items.style || { width: '100%' }"
                    >
                      <v-menu
                        class="open-color-picker"
                        :close-on-content-click="false"
                        location="bottom"
                        v-if="items.type == 'colorpicker'"
                      >
                        <template v-slot:activator="{ props: menuProps }">
                          <div
                            class="color-square"
                            :style="{ '--color': values[property.field][items.code].value }"
                            v-bind="menuProps"
                          ></div>
                        </template>
                        <v-color-picker
                          class="color-picker"
                          v-model="values[property.field][items.code].value"
                          :modes="items.modes"
                          elevation="0"
                          width="206"
                          @update:modelValue="updateColor($event, items)"
                        ></v-color-picker>
                      </v-menu>
                      <a-input
                        class="panel-input"
                        v-model:value="values[property.field][items.code].value"
                        :bordered="false"
                        size="small"
                        @blur="updateInput($event, items)"
                        v-if="items.type == 'input'"
                      />
                      <custom-input-number
                        v-model:value="values[property.field][items.code].value"
                        :step="items.step"
                        :min="items.min"
                        :max="items.max"
                        @updateValue="updateNumber($event, items)"
                        v-if="items.type == 'inputnumber'"
                      ></custom-input-number>
                      <custom-slider
                        :max="items.max"
                        :min="items.min"
                        :step="items.step"
                        :amplitude="items.amplitude"
                        v-model:value="values[property.field][items.code].value"
                        @updateValue="updateSlider($event, items)"
                        v-if="items.type == 'slider'"
                      ></custom-slider>
                    </div>
                  </template>

                  <a-select
                    v-if="formItem.type == 'select'"
                    v-model:value="values[property.field][formItem.code].value"
                    :options="formItem.options"
                    size="small"
                    :bordered="false"
                    class="panel-select"
                    popupClassName="select-options"
                    @change="updateSelect($event, formItem)"
                  >
                    <template #suffixIcon><SvgIcon name="chevrondown" /></template>
                  </a-select>

                  <custom-radio
                    v-if="formItem.type == 'radio'"
                    v-model:value="values[property.field][formItem.code].value"
                    :options="formItem.options"
                    :name="formItem.code"
                    @updateValue="updateRadio($event, formItem)"
                  ></custom-radio>

                  <div class="info-pill" v-if="formItem.type == 'info'">
                    {{ values[property.field][formItem.code]?.value }}
                  </div>

                  <custom-upload
                    v-if="formItem.type == 'upload'"
                    :style="formItem.style"
                    :loading="formItem.loading"
                    :accept="formItem.accept"
                    @updateValue="updateUpload($event, formItem)"
                    v-model:value="values[property.field][formItem.code].image.value"
                    :texture="values[property.field][formItem.code].texture.value"
                  ></custom-upload>
                </div>
              </div>
            </div>
          </div>

          <div class="panel-container" v-for="item in property.list" :key="item.code">
            <div class="panel-header collapsible-header" @click="togglePanel(item.code)">
              <div class="container">
                <div class="title">{{ item.name }}</div>
                <div class="attachment">
                  <div class="attachment-container"></div>
                  <div class="attachment-container">
                    <span class="collapse-arrow" :class="{ collapsed: collapsedMap[item.code] }">
                      <SvgIcon name="chevrondown" size="12" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div class="item" v-show="!collapsedMap[item.code]">
              <div class="panel-lr" v-for="formItem in item.form" :key="formItem.code || formItem.name">
                <div class="container">
                  <div class="panel-lr-label" :title="formItem.name">{{ formItem.name }}</div>
                  <div class="right-sider">
                    <template v-if="formItem.type == 'multipart'">
                      <div
                        v-for="(items, idx) in formItem.items"
                        :key="`${items.code}_${idx}`"
                        :class="[items.className]"
                        :style="items.style"
                      >
                        <v-menu
                          class="open-color-picker"
                          :close-on-content-click="false"
                          location="bottom"
                          v-if="items.type == 'colorpicker'"
                        >
                          <template v-slot:activator="{ props: menuProps }">
                            <div
                              class="color-square"
                              :style="{ '--color': values[property.field][items.code].value }"
                              v-bind="menuProps"
                            ></div>
                          </template>
                          <v-color-picker
                            class="color-picker"
                            v-model="values[property.field][items.code].value"
                            :modes="items.modes"
                            elevation="0"
                            width="206"
                            @update:modelValue="updateColor($event, items)"
                          ></v-color-picker>
                        </v-menu>
                        <a-input
                          class="panel-input"
                          v-model:value="values[property.field][items.code].value"
                          :bordered="false"
                          size="small"
                          @blur="updateInput($event, items)"
                          v-if="items.type == 'input'"
                        />
                        <custom-input-number
                          v-model:value="values[property.field][items.code].value"
                          :min="items.min"
                          :max="items.max"
                          :step="items.step"
                          @updateValue="updateNumber($event, items)"
                          v-if="items.type == 'inputnumber'"
                        ></custom-input-number>
                        <custom-slider
                          :max="items.max"
                          :min="items.min"
                          :step="items.step"
                          :amplitude="items.amplitude"
                          v-model:value="values[property.field][items.code].value"
                          @updateValue="updateSlider($event, items)"
                          v-if="items.type == 'slider'"
                        ></custom-slider>
                      </div>
                    </template>

                    <a-select
                      v-if="formItem.type == 'select'"
                      v-model:value="values[property.field][formItem.code].value"
                      :options="formItem.options"
                      size="small"
                      :bordered="false"
                      class="panel-select"
                      popupClassName="select-options"
                      @change="updateSelect($event, formItem)"
                    >
                      <template #suffixIcon><SvgIcon name="chevrondown" /></template>
                    </a-select>

                    <custom-radio
                      v-if="formItem.type == 'radio'"
                      v-model:value="values[property.field][formItem.code].value"
                      :options="formItem.options"
                      :name="formItem.code"
                      @updateValue="updateRadio($event, formItem)"
                    ></custom-radio>

                    <div class="info-pill" v-if="formItem.type == 'info'">
                      {{ values[property.field][formItem.code]?.value }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </a-config-provider>
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import { theme } from 'ant-design-vue';
import CustomInputNumber from '@/components/inputNumber.vue';
import CustomRadio from '@/components/radio.vue';
import CustomUpload from '@/components/upload.vue';
import CustomSlider from '@/components/slider.vue';
import SvgIcon from '@/components/svg-icon.vue';
import * as values from '@/three/data/index.ts';
import global from '@/utils/global.ts';

defineProps<{
  property: any;
}>();

const collapsedMap = reactive<Record<string, boolean>>({});

const togglePanel = (code: string) => {
  if (!code) return;
  collapsedMap[code] = !collapsedMap[code];
};

const updateInput = (value: any, object3d: any) => {
  const hex = value.target.value;
  global.propertyPlane?.updateInput(hex, object3d);
};

const updateColor = (value: any, object3d: any) => {
  global.propertyPlane?.updateColor(value, object3d);
};

const updateNumber = (value: any, object3d: any) => {
  global.propertyPlane?.updateNumber(value, object3d);
};

const updateSlider = (value: any, object3d: any) => {
  global.propertyPlane?.updateSlider(value, object3d);
};

const updateRadio = (value: any, object3d: any) => {
  global.propertyPlane?.updateRadio(value, object3d);
};

const updateSelect = (value: any, object3d: any) => {
  global.propertyPlane?.updateSelect(value, object3d);
};

const updateUpload = (value: any, object3d: any) => {
  global.propertyPlane?.updateUpload(value, object3d);
};
</script>
<style scoped lang="scss">
.collapsible-header {
  cursor: pointer;
  user-select: none;
}
.collapse-arrow {
  display: inline-flex;
  align-items: center;
  opacity: 0.55;
  transition: transform 0.18s ease, opacity 0.18s ease;
  &.collapsed {
    transform: rotate(-90deg);
  }
}
.collapsible-header:hover .collapse-arrow {
  opacity: 0.9;
}
.info-pill {
  width: 100%;
  height: 24px;
  padding: 0 8px;
  border-radius: 8px;
  background: var(--color-aplha-05);
  color: rgba(255, 255, 255, 0.78);
  font-size: 11px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
