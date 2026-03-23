<script setup lang="ts">
interface Props {
  title?: string
  leftText?: string
  leftArrow?: boolean
  background?: string
  border?: boolean
  fixed?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  leftText: '',
  leftArrow: true,
  background: '#ffffff',
  border: false,
  fixed: false,
})

const emit = defineEmits<{
  clickLeft: []
}>()

const handleClickLeft = () => {
  emit('clickLeft')
}
</script>

<template>
  <div
    class="xh-nav-bar"
    :class="{ 'is-fixed': fixed, 'has-border': border }"
    :style="{ background }"
  >
    <div class="nav-left" @click="handleClickLeft">
      <van-icon
        v-if="leftArrow"
        name="arrow-left"
        class="nav-arrow"
        size="18"
      />
      <span v-if="leftText" class="nav-left-text">{{ leftText }}</span>
    </div>
    <div class="nav-title">
      {{ title }}
    </div>
    <div class="nav-right">
      <slot name="right" />
    </div>
  </div>
</template>

<style scoped>
.xh-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  position: relative;
  z-index: 100;
}

.xh-nav-bar.is-fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.xh-nav-bar.has-border {
  border-bottom: 1px solid var(--xh-border);
}

.nav-left {
  display: flex;
  align-items: center;
  min-width: 60px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.nav-arrow {
  color: #333;
}

.nav-left-text {
  font-size: 14px;
  color: #333;
  margin-left: 4px;
}

.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 600;
  color: var(--xh-text);
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 60px;
}
</style>
