<template>
  <div class="radio">
      <label class="radio-container" :class="{'radio-container-selected':inputValue == item.value}" v-for="item in options">
        <div class="radio-item">
          <input type="radio" :name="name" :value="item.value" @click="onClick">
        </div>
        <span>{{ item.label }}</span>
      </label>
  </div>
</template>
<script setup lang="ts">
import {onMounted, ref} from 'vue'
const props = defineProps({
  name:String,
  value: Boolean,
  options:Array<any>
})

const inputValue = ref(props.value)
const emit = defineEmits(['updateValue']);
const onClick = (e) => {
  inputValue.value = JSON.parse(e.target.value.toLowerCase())
  emit('updateValue', { value: inputValue.value});
}
onMounted(()=> {
  console.log(inputValue.value)
})
</script>
<style scoped lang="scss">
.radio{
  display: flex;
  gap: var(--space-1);
  width: 100%;
}
.radio-container{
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
  &:hover{
    background: var(--color-aplha-09);
  }
}
.radio-item{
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
.radio-container-selected{
  background-color: var(--color-blue);
  color: #fff;
  &:hover{
    background-color: var(--color-blue);
    cursor: default;
  }
}
</style>