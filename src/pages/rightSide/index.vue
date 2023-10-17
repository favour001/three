<template>
    <div class="right-side box-container">
      <div class="properties-content">
        <div class="properties-item">
          <div class="properties-name">Position</div>
          <div class="properties-value">
            <a-input-number class="properties-input" :bordered="false" prefix="x" :controls="false" size="small" />
            <a-input-number class="properties-input" :bordered="false" prefix="y" :controls="false" size="small" />
            <a-input-number class="properties-input" :bordered="false" prefix="z" :controls="false" size="small" />
          </div>
        </div>
        <div></div>
        <div></div>
      </div>
    </div>
</template>
<script setup lang="ts">

</script>
<style lang="scss">
  .properties-content{
    padding: 16px 12px;
    &:not(:last-child){
      border-bottom: 1px solid rgba(255, 255, 255, .05);
    }
  }
  .properties-item{
    display: grid;
    gap: 4px;
    grid-template-columns: 60px calc(100% - 64px);
    align-items: center;
    position: relative;
  }
  .properties-name{
    font-size: 12px;
    color: rgba(255, 255, 255, .6);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 60px;
  }
  .properties-value{
    display: flex;
    gap: 4px;
  }
  .properties-input{
    flex-grow: 1;
    flex-shrink: 1;
    position: relative;
    width: 100%;
    color: rgba(255, 255, 255, .8);

    padding: 0;
    font-size: 12px;
    .ant-input-number-prefix{
      position: absolute;
      top: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      user-select: none;
      height: 100%;
      width: 20px;
      color: #2b99ff;
      opacity: .6;
      text-transform: capitalize;
      margin-inline-end: 0;
    }
    .ant-input-number{
      padding-left: 16px;
      padding-right: 4px;
      background-color: rgba(255, 255, 255, .05);
      border-radius: 8px;

      .ant-input-number-input{
        color: rgba(255, 255, 255, .5);
      }
      &:hover{
        background-color: rgba(255, 255, 255, .09);
      }
    }
  }
</style>