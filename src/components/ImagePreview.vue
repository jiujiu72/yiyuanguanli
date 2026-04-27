<script setup>
import { ref, computed, watch } from 'vue'
import { Close, ZoomIn, ZoomOut, RefreshLeft, RefreshRight } from '@element-plus/icons-vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  imageUrl: {
    type: String,
    default: ''
  },
  previewList: {
    type: Array,
    default: () => []
  },
  initialIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:visible', 'close'])

const currentIndex = ref(props.initialIndex)
const scale = ref(1)
const rotate = ref(0)
const isVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const currentImage = computed(() => {
  if (props.previewList.length > 0 && currentIndex.value < props.previewList.length) {
    return props.previewList[currentIndex.value]
  }
  return props.imageUrl
})

const handleClose = () => {
  isVisible.value = false
  scale.value = 1
  rotate.value = 0
  emit('close')
}

const handleZoomIn = () => {
  if (scale.value >= 10) return
  scale.value += 0.5
}

const handleZoomOut = () => {
  if (scale.value <= 0.5) return
  scale.value -= 0.5
}

const handleRotateLeft = () => {
  rotate.value -= 90
}

const handleRotateRight = () => {
  rotate.value += 90
}

const handlePrev = () => {
  if (props.previewList.length === 0) return
  currentIndex.value = (currentIndex.value - 1 + props.previewList.length) % props.previewList.length
  scale.value = 1
  rotate.value = 0
}

const handleNext = () => {
  if (props.previewList.length === 0) return
  currentIndex.value = (currentIndex.value + 1) % props.previewList.length
  scale.value = 1
  rotate.value = 0
}

const handleMaskClick = (e) => {
  if (e.target === e.currentTarget) {
    handleClose()
  }
}

watch(() => props.visible, (newVal) => {
  if (newVal) {
    currentIndex.value = props.initialIndex
    scale.value = 1
    rotate.value = 0
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="el-image-viewer-fade">
      <div 
        v-if="isVisible" 
        class="custom-image-viewer__wrapper"
        @click="handleMaskClick"
      >
        <div class="custom-image-viewer__mask"></div>
        
        <div class="custom-image-viewer__actions">
          <span 
            v-if="previewList.length > 1" 
            class="custom-image-viewer__index"
          >
            {{ currentIndex + 1 }} / {{ previewList.length }}
          </span>
          <button class="custom-image-viewer__btn" @click.stop="handleZoomIn">
            <ZoomIn />
          </button>
          <button class="custom-image-viewer__btn" @click.stop="handleZoomOut">
            <ZoomOut />
          </button>
          <button class="custom-image-viewer__btn" @click.stop="handleRotateLeft">
            <RefreshLeft />
          </button>
          <button class="custom-image-viewer__btn" @click.stop="handleRotateRight">
            <RefreshRight />
          </button>
          <button class="custom-image-viewer__btn" @click.stop="handleClose">
            <Close />
          </button>
        </div>
        
        <div class="custom-image-viewer__container">
          <button 
            v-if="previewList.length > 1" 
            class="custom-image-viewer__prev"
            @click.stop="handlePrev"
          >
            <svg viewBox="0 0 1024 1024" width="36" height="36">
              <path 
                d="M872 474H286.9l350.2-304c5.6-4.9 2.2-14-5.2-14h-88.5c-3.9 0-7.6 1.4-10.5 3.9L155 480c-8.3 7.2-8.3 20.8 0 28l378.9 320.1c2.9 2.5 6.6 3.9 10.5 3.9h88.5c7.4 0 10.8-9.2 5.2-14L286.9 518H872c4.4 0 8-3.6 8-8v-28c0-4.4-3.6-8-8-8z" 
                fill="#ffffff"
              />
            </svg>
          </button>
          
          <div 
            class="custom-image-viewer__img-wrapper"
            :style="{
              transform: `scale(${scale}) rotate(${rotate}deg)`,
              transition: 'transform 0.3s ease'
            }"
          >
            <img 
              :src="currentImage" 
              alt="预览图片" 
              class="custom-image-viewer__img"
            />
          </div>
          
          <button 
            v-if="previewList.length > 1" 
            class="custom-image-viewer__next"
            @click.stop="handleNext"
          >
            <svg viewBox="0 0 1024 1024" width="36" height="36">
              <path 
                d="M152 550h585.1L386.9 854c-5.6 4.9-2.2 14 5.2 14h88.5c3.9 0 7.6-1.4 10.5-3.9l378.9-320.1c8.3-7.2 8.3-20.8 0-28L870.6 155.9c-2.9-2.5-6.6-3.9-10.5-3.9h-88.5c-7.4 0-10.8 9.2-5.2 14l350.2 304H152c-4.4 0-8 3.6-8 8v28c0 4.4 3.6 8 8 8z" 
                fill="#ffffff"
              />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
/* ==========================================================================
   自定义图片预览组件 - 完全独立于层叠上下文
   ========================================================================== */

/* 过渡动画 */
.el-image-viewer-fade-enter-active,
.el-image-viewer-fade-leave-active {
  transition: opacity 0.3s ease;
}

.el-image-viewer-fade-enter-from,
.el-image-viewer-fade-leave-to {
  opacity: 0;
}

/* 最外层容器 - 使用极高的 z-index 确保在最上层 */
.custom-image-viewer__wrapper {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 9999999 !important;
  margin: 0 !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  overflow: hidden !important;
}

/* 遮罩层 */
.custom-image-viewer__mask {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  background-color: rgba(0, 0, 0, 0.85) !important;
  z-index: 9999999 !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 操作按钮栏 */
.custom-image-viewer__actions {
  position: fixed !important;
  top: 20px !important;
  right: 20px !important;
  z-index: 10000000 !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  background-color: rgba(0, 0, 0, 0.5) !important;
  border-radius: 6px !important;
  padding: 8px 12px !important;
}

/* 索引显示 */
.custom-image-viewer__index {
  color: #ffffff !important;
  font-size: 14px !important;
  margin-right: 8px !important;
  padding-right: 8px !important;
  border-right: 1px solid rgba(255, 255, 255, 0.3) !important;
}

/* 操作按钮 */
.custom-image-viewer__btn {
  background-color: transparent !important;
  border: none !important;
  color: #ffffff !important;
  cursor: pointer !important;
  padding: 4px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  border-radius: 4px !important;
  transition: background-color 0.2s ease !important;
  z-index: 10000001 !important;
}

.custom-image-viewer__btn:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

.custom-image-viewer__btn svg {
  width: 20px !important;
  height: 20px !important;
}

/* 图片容器 */
.custom-image-viewer__container {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 10000000 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100vw !important;
  height: 100vh !important;
}

/* 上一张/下一张按钮 */
.custom-image-viewer__prev,
.custom-image-viewer__next {
  position: fixed !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  background-color: rgba(0, 0, 0, 0.3) !important;
  border: none !important;
  border-radius: 50% !important;
  width: 50px !important;
  height: 50px !important;
  cursor: pointer !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: background-color 0.2s ease !important;
  z-index: 10000001 !important;
}

.custom-image-viewer__prev:hover,
.custom-image-viewer__next:hover {
  background-color: rgba(0, 0, 0, 0.5) !important;
}

.custom-image-viewer__prev {
  left: 40px !important;
}

.custom-image-viewer__next {
  right: 40px !important;
}

/* 图片包装器 */
.custom-image-viewer__img-wrapper {
  position: relative !important;
  z-index: 10000001 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  max-width: 90vw !important;
  max-height: 90vh !important;
}

/* 图片 */
.custom-image-viewer__img {
  max-width: 90vw !important;
  max-height: 90vh !important;
  object-fit: contain !important;
  display: block !important;
  z-index: 10000002 !important;
  position: relative !important;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .custom-image-viewer__prev,
  .custom-image-viewer__next {
    width: 40px !important;
    height: 40px !important;
  }
  
  .custom-image-viewer__prev {
    left: 16px !important;
  }
  
  .custom-image-viewer__next {
    right: 16px !important;
  }
  
  .custom-image-viewer__prev svg,
  .custom-image-viewer__next svg {
    width: 28px !important;
    height: 28px !important;
  }
}
</style>
