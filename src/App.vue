<script setup>
</script>

<template>
  <router-view />
</template>

<style>
/* ==========================================================================
   全局图片预览层级修复 - 彻底解决图片预览被遮挡问题
   ========================================================================== */

/* --------------------------------------------------------------------------
   核心修复：图片预览组件层级提升
   -------------------------------------------------------------------------- */

/* 最外层图片预览容器 - 设置为极高 z-index */
.el-image-viewer__wrapper,
body > .el-image-viewer__wrapper,
.v-modal-enter,
.v-modal-leave {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 9999999 !important;
  width: 100vw !important;
  height: 100vh !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 图片预览遮罩层 */
.el-image-viewer__mask,
body > .el-image-viewer__mask {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 9999999 !important;
  background-color: rgba(0, 0, 0, 0.85) !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 图片查看器主体 */
.el-image-viewer,
body > .el-image-viewer {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 10000000 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 图片容器 */
.el-image-viewer__img,
.el-image-viewer img {
  z-index: 10000001 !important;
  max-width: 90vw !important;
  max-height: 90vh !important;
  position: relative !important;
}

/* 操作按钮栏 */
.el-image-viewer__actions,
.el-image-viewer .el-image-viewer__actions {
  position: fixed !important;
  top: 20px !important;
  right: 20px !important;
  z-index: 10000002 !important;
}

/* 单个操作按钮 */
.el-image-viewer__btn,
.el-image-viewer__actions button {
  z-index: 10000003 !important;
  position: relative !important;
}

/* 关闭按钮 */
.el-image-viewer__close,
.el-image-viewer .el-image-viewer__close {
  z-index: 10000004 !important;
  position: fixed !important;
  top: 20px !important;
  right: 20px !important;
}

/* --------------------------------------------------------------------------
   层叠上下文处理 - 确保不会创建干扰的层叠上下文
   -------------------------------------------------------------------------- */

/* 管理布局容器 - 确保不会创建干扰的层叠上下文 */
.admin-layout {
  position: static !important;
  z-index: auto !important;
  transform: none !important;
  filter: none !important;
  backdrop-filter: none !important;
  perspective: none !important;
  isolation: auto !important;
}

/* 内容区域 - 确保不会裁剪图片预览 */
.content-area,
.admin-layout .content-area {
  position: static !important;
  z-index: auto !important;
  transform: none !important;
  filter: none !important;
  backdrop-filter: none !important;
  perspective: none !important;
  isolation: auto !important;
}

/* --------------------------------------------------------------------------
   降低可能遮挡图片预览的元素的 z-index
   -------------------------------------------------------------------------- */

/* 侧边栏层级控制 */
.sidebar,
.admin-layout .sidebar {
  z-index: 100 !important;
  position: relative !important;
  transform: none !important;
}

/* 顶部导航栏层级控制 */
.header,
.admin-layout .header {
  z-index: 99 !important;
  position: relative !important;
  transform: none !important;
}

/* 表格层级控制 */
.el-table {
  position: relative !important;
  z-index: 1 !important;
  transform: none !important;
  filter: none !important;
  backdrop-filter: none !important;
}

.el-table__body-wrapper,
.el-table__header-wrapper,
.el-table__footer-wrapper {
  position: static !important;
  z-index: auto !important;
  transform: none !important;
}

.el-table__row {
  position: relative !important;
  z-index: 1 !important;
  transform: none !important;
}

.el-table__cell {
  position: relative !important;
  z-index: 1 !important;
  transform: none !important;
}

/* 表格固定列处理 - 大幅降低其层级 */
.el-table__fixed,
.el-table__fixed-right,
.el-table__fixed-left {
  z-index: 10 !important;
  position: absolute !important;
  transform: none !important;
}

.el-table__fixed-header-wrapper,
.el-table__fixed-footer-wrapper,
.el-table__fixed-body-wrapper {
  z-index: 11 !important;
  position: static !important;
  transform: none !important;
}

/* 卡片组件层级 */
.el-card {
  position: relative !important;
  z-index: 1 !important;
  transform: none !important;
  filter: none !important;
  backdrop-filter: none !important;
}

/* --------------------------------------------------------------------------
   弹窗和消息组件层级控制 - 确保低于图片预览
   -------------------------------------------------------------------------- */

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

.el-popover {
  z-index: 2000 !important;
}

.el-tooltip__popper {
  z-index: 2000 !important;
}

/* --------------------------------------------------------------------------
   确保 body 和 html 不会创建干扰的层叠上下文
   -------------------------------------------------------------------------- */

html,
body {
  position: static !important;
  z-index: auto !important;
  transform: none !important;
  filter: none !important;
  backdrop-filter: none !important;
  perspective: none !important;
  isolation: auto !important;
}

/* --------------------------------------------------------------------------
   媒体查询中的响应式样式 - 确保不会干扰图片预览
   -------------------------------------------------------------------------- */

@media (max-width: 768px) {
  .sidebar,
  .admin-layout .sidebar {
    z-index: 100 !important;
  }
}
</style>
