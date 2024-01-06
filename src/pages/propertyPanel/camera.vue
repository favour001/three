

<template>
  <div class="camera">
    <div class="panel-header">
      相机
    </div>
    <div class="panel-container" v-for="(item,key) in property">
      <div class="panel-updown-item" v-if="key === 'action'">
        <div class="panel-content-header">
          <div clas="panel-title">{{ item.name }}</div>
          <div class="panel-tool">
            <div v-for="toolItem in item.toolList">
              <button class="tool-btn" v-if="toolItem.key === 'add'" @click="openDialog">
                  <PlusOutlined />
              </button>
            </div>
          </div>
        </div>
        <div class="panel-items">
          <div class="items-container">
            <div class="close">
              <div class="close-icon"><CloseOutlined /></div>
            </div>
            <div class="item-wrapper">
              <div class="item-content">
                漫游
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <custom-dialog ref="model" title="相机动画">
      <slot>
        <div class="camera-action">
          <a-form
              :model="dynamicValidateForm"
              name="basic"
              autocomplete="off"
          >
            <a-form-item
                label="动作"
                name="action"
            >
              <a-select
                  ref="select"
                  size="middle"
              >
                <a-select-option value="jack">Jack</a-select-option>
                <a-select-option value="lucy">Lucy</a-select-option>
                <a-select-option value="disabled" disabled>Disabled</a-select-option>
                <a-select-option value="Yiminghe">yiminghe</a-select-option>
              </a-select>
            </a-form-item>
            <a-space
                v-for="(sight, index) in dynamicValidateForm.sights"
                :key="sight.id"
                align="baseline"
            >
              <a-form-item
                  label="路径"
                  name="action"
              >
                <a-button type="primary" size="small" @click="draw">规划路径</a-button>
              </a-form-item>
              <a-form-item
                  label="相机视角"
                  name="action"
              >
                <a-button type="primary" size="small">设置相机视角</a-button>
              </a-form-item>
              <MinusCircleOutlined @click="removeSight(sight)" />
            </a-space>
            <a-form-item>
              <a-button type="dashed" block @click="addSight">
                <PlusOutlined />
                Add sights
              </a-button>
            </a-form-item>
          </a-form>
        </div>
      </slot>
    </custom-dialog>
  </div>
</template>
<script setup lang="ts">
import {
  CloseOutlined,
  PlusOutlined,
  MinusCircleOutlined
} from '@ant-design/icons-vue';
import { onMounted, watch } from "vue";
// import showDialog from '@/components/dialog.js'
import CustomDialog from '@/components/dialog.vue'
import Beziercurve from '@/three/models/beziercurve.ts'
import { ref, reactive } from 'vue'
  interface Action {
    name?:string,
    toolList:Array<any>,
    list:[]
  }

  const model = ref<any>()

  interface Property{
    action:Action
  }
  const props = defineProps<{
    property:Property
  }>()

  interface FormState {
    username: string;
    password: string;
    remember: boolean;
  }

  const formState = reactive<FormState>({
    username: '',
    password: '',
    remember: true,
  });

  interface Sights {
    value: string;
    price: string;
    id: number;
  }

  const dynamicValidateForm = reactive<{ sights: Sights[]; area: string }>({
    sights: [],
    area: '',
  });
  watch(
      () => dynamicValidateForm.area,
      () => {
        dynamicValidateForm.sights = [];
      },
  );
  const removeSight = (item: Sights) => {
    const index = dynamicValidateForm.sights.indexOf(item);
    if (index !== -1) {
      dynamicValidateForm.sights.splice(index, 1);
    }
  };
  const addSight = () => {
    dynamicValidateForm.sights.push({
      value: '',
      price: '',
      id: Date.now(),
    });
  };

  const openDialog = () => {
    model.value.modelShow()
  }

  const draw = () => {
    const curve = new Beziercurve();
    curve.create();
  }

  onMounted(() => {

    console.log(props.property);

  })
</script>
<style scoped lang="scss">
.camera-action{
  padding: 16px 12px;
  width: 336px;
}
</style>