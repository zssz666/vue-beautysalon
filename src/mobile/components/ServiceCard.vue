<script setup lang="ts">
interface Props {
  image?: string
  title: string
  desc?: string
  price: number
  duration?: string
  tags?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  image: '',
  desc: '',
  duration: '',
  tags: () => [],
})

const formatPrice = (price: number) => {
  return `¥${price}`
}
</script>

<template>
  <div class="service-card">
    <div class="service-image">
      <img v-if="image" :src="image" :alt="title" />
      <div v-else class="image-placeholder">
        <van-icon name="photo" size="24" color="#ccc" />
      </div>
    </div>
    <div class="service-content">
      <div class="service-title">{{ title }}</div>
      <div v-if="desc" class="service-desc">{{ desc }}</div>
      <div v-if="tags.length" class="service-tags">
        <span v-for="tag in tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
      <div class="service-bottom">
        <span class="service-price">{{ formatPrice(price) }}</span>
        <span v-if="duration" class="service-duration">{{ duration }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.service-card {
  display: flex;
  background: var(--xh-card-bg);
  border-radius: var(--xh-radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.service-card:active {
  transform: scale(0.98);
}

.service-image {
  width: 90px;
  height: 120px;
  flex-shrink: 0;
  overflow: hidden;
}

.service-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.service-content {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.service-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--xh-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.service-desc {
  font-size: 12px;
  color: var(--xh-text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  margin-bottom: 6px;
}

.service-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 6px;
}

.tag {
  font-size: 10px;
  color: #666;
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.service-bottom {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.service-price {
  font-size: 17px;
  font-weight: 700;
  color: var(--xh-primary);
}

.service-duration {
  font-size: 12px;
  color: var(--xh-text-secondary);
}
</style>
