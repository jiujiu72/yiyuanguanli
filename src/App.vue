<script setup>
</script>

<template>
  <router-view />
</template>

<style>
/* 全局图片预览层级修复 - 确保图片预览覆盖所有页面内容 */

/* 最外层图片预览容器 */
.el-image-viewer__wrapper {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 999999 !important;
  width: 100vw !important;
  height: 100vh !important;
}

/* 图片预览遮罩层 */
.el-image-viewer__mask {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 999999 !important;
  background-color: rgba(0, 0, 0, 0.85) !important;
}

/* 图片查看器主体 */
.el-image-viewer {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 1000000 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

/* 图片容器 */
.el-image-viewer__img {
  z-index: 1000001 !important;
  max-width: 90vw !important;
  max-height: 90vh !important;
}

/* 操作按钮栏 */
.el-image-viewer__actions {
  position: fixed !important;
  top: 20px !important;
  right: 20px !important;
  z-index: 1000002 !important;
}

/* 单个操作按钮 */
.el-image-viewer__btn {
  z-index: 1000003 !important;
}

/* 确保弹窗、消息框等组件的层级，让它们低于图片预览 */
.el-dialog__wrapper {
  z-index: 2000 !important;
}

.el-message-box__wrapper {
  z-index: 3000 !important;
}

.el-drawer {
  z-index: 4000 !important;
}

.el-message {
  z-index: 5000 !important;
}

.el-notification {
  z-index: 6000 !important;
}

/* 侧边栏和导航栏层级控制 - 确保在正常情况下显示，但低于图片预览 */
.admin-layout .sidebar {
  z-index: 100 !important;
}

.admin-layout .header {
  z-index: 99 !important;
}

/* 表格层级控制 - 确保表格内容不会遮挡图片预览 */
.el-table {
  position: relative !important;
  z-index: 1 !important;
}

.el-table__body-wrapper,
.el-table__header-wrapper,
.el-table__footer-wrapper {
  position: relative !important;
  z-index: 1 !important;
}

.el-table__row {
  position: relative !important;
  z-index: 1 !important;
}

.el-table__cell {
  position: relative !important;
  z-index: 1 !important;
}

/* 表格固定列处理 - 降低其层级，确保不会遮挡图片预览 */
.el-table__fixed,
.el-table__fixed-right {
  z-index: 10 !important;
}

.el-table__fixed-header-wrapper,
.el-table__fixed-footer-wrapper,
.el-table__fixed-body-wrapper {
  z-index: 11 !important;
}

/* 卡片组件层级 */
.el-card {
  position: relative !important;
  z-index: 1 !important;
}
</style>
