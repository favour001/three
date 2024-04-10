<script setup lang="ts">

import SvgIcon from "@/components/svg-icon.vue";
</script>

<template>
  <div class="constainer">
    <div class="panel-header">
      <div class="container">
        <div class="title">
          动作列表
        </div>
        <div class="action-header-tool attachment">
          <div class="attachment-container"></div>
          <div class="attachment-container">
            <a-dropdown placement="bottomRight">
              <template #overlay>
                <a-menu class="group">
                  <a-menu-item class="item item-container" :key="item.key" v-for="(item,index) in action.list">
                    <div class="item-icon">
                      <SvgIcon :name="item.icon" size="18"/>
                    </div>
                    <div class="item-label">
                      {{ item.name }}
                    </div>
                  </a-menu-item>
                </a-menu>
              </template>
              <button class="attachment-button">
                <SvgIcon name="add"/>
              </button>
            </a-dropdown>
          </div>
        </div>
      </div>
    </div>
    <div class="item">
      <div class="trigger">
        <div class="content info-panel">
          <SvgIcon name="info" size="22"/>
          <div class="item-text">
            添加动作
          </div>
        </div>
        <div class="container empty-panel">
          <div class="item-wrapper">
            <div class="empty-panel-button">
              <button class="container action-button" v-for="(item,index) in action.list" :key="index">
                <div class="action-button-content">
                  <SvgIcon :name="item.icon" size="18"/>
                  <div class="action-button-text">{{ item.name }}</div>
                  <PlusOutlined class="icon-visible"/>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">

</style>