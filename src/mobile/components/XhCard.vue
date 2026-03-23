<script setup lang="ts">
interface Props {
  padding?: boolean
  margin?: boolean
  shadow?: boolean
  radius?: string
}

const props = withDefaults(defineProps<Props>(), {
  padding: true,
  margin: true,
  shadow: true,
  radius: '16px',
})
</script>

<template>
  <div
    class="xh-card"
    :class="{
      'no-padding': !padding,
      'no-margin': !margin,
      'no-shadow': !shadow,
    }"
    :style="{ borderRadius: radius }"
  >
    <slot />
  </div>
</template>

<style scoped>
.xh-card {
  background: var(--xh-card-bg);
  border-radius: var(--xh-radius-lg);
  box-shadow: var(--xh-shadow);
  padding: var(--xh-spacing);
  margin: var(--xh-spacing);
  transition: transform 0.2s, box-shadow 0.2s;
}

.xh-card:active {
  transform: scale(0.98);
}

.no-padding {
  padding: 0;
}

.no-margin {
  margin: 0;
}

.no-shadow {
  box-shadow: none;
}
</style>
