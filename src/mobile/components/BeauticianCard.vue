<script setup lang="ts">
interface Props {
  avatar?: string
  name: string
  rating?: number
  expertise?: string[]
  experience?: string
  selected?: boolean
}

withDefaults(defineProps<Props>(), {
  avatar: '',
  rating: 0,
  expertise: () => [],
  experience: '',
  selected: false,
})

const emit = defineEmits<{
  click: []
}>()

const handleClick = () => {
  emit('click')
}
</script>

<template>
  <div
    class="beautician-card"
    :class="{ 'is-selected': selected }"
    @click="handleClick"
  >
    <div class="avatar-wrapper">
      <div class="avatar">
        <img v-if="avatar" :src="avatar" :alt="name" />
        <div v-else class="avatar-placeholder">
          {{ name.charAt(0) }}
        </div>
      </div>
      <van-icon
        v-if="selected"
        name="success"
        class="selected-icon"
        size="16"
      />
    </div>

    <div class="info">
      <div class="info-row name-row">
        <span class="name">{{ name }}</span>
        <div v-if="rating" class="rating-wrapper">
          <van-rate
            :model-value="rating"
            readonly
            size="12"
            color="#ff6b81"
            void-color="#eee"
          />
          <span class="rating-value">{{ rating.toFixed(1) }}</span>
        </div>
      </div>
      <div v-if="experience" class="info-row experience">
        {{ experience }}
      </div>
      <div v-if="expertise.length" class="info-row tags">
        <span
          v-for="(tag, index) in expertise.slice(0, 3)"
          :key="index"
          class="tag"
        >
          {{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.beautician-card {
  display: flex;
  align-items: center;
  padding: 12px;
  background: var(--xh-card-bg);
  border-radius: var(--xh-radius-md);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.beautician-card.is-selected {
  background: rgba(255, 107, 129, 0.05);
  border-color: var(--xh-primary);
}

.beautician-card:active {
  transform: scale(0.98);
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
  margin-right: 12px;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #ffe4e9 0%, #ffd4dc 100%);
  color: var(--xh-primary);
  font-size: 22px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.selected-icon {
  position: absolute;
  right: -2px;
  bottom: -2px;
  background: var(--xh-primary);
  color: #fff;
  border-radius: 50%;
  padding: 3px;
}

.info {
  flex: 1;
  min-width: 0;
}

.info-row {
  margin-bottom: 4px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.name {
  font-size: 16px;
  font-weight: 600;
  color: var(--xh-text);
}

.rating-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-value {
  font-size: 13px;
  color: #ff6b81;
  font-weight: 500;
}

.experience {
  font-size: 13px;
  color: var(--xh-text-secondary);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag {
  font-size: 11px;
  color: var(--xh-primary);
  background: rgba(255, 107, 129, 0.1);
  padding: 2px 8px;
  border-radius: 10px;
}
</style>
