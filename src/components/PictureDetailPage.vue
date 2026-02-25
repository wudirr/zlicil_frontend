<template>
  <div id="pictureDetailPage">
    <a-row :gutter="[16, 16]">
      <a-col :sm="24" :md="16" :lg="16" :xl="16">
        <div>
          <a-card title="图片预览" class="transparent-card" :bordered="false">
            <a-image :src="pictureVO.url" style="height: 100%;width: 100%;object-fit: cover;" />
          </a-card>
        </div>
      </a-col>
      <a-col :sm="24" :md="8" :lg="8" :xl="8">
        <div style="margin-top: 50px;">
          <a-card style="max-height: 100%;">
            <a-descriptions title="图片信息" :column="1">
              <a-descriptions-item label="作者">
                <a-space>
                  <a-avatar :src="user.userAvatar" size="medium"></a-avatar>
                  <div>{{ user.userName }}</div>
                </a-space>
              </a-descriptions-item>
              <a-descriptions-item label="名称">{{ pictureVO.name }}</a-descriptions-item>
              <a-descriptions-item label="简介">{{ pictureVO.introduction || '暂无简介' }}</a-descriptions-item>
              <a-descriptions-item label="创建时间">{{ pictureVO.createTime }}</a-descriptions-item>
              <a-descriptions-item label="格式">{{ pictureVO.picFormat }}</a-descriptions-item>
              <a-descriptions-item label="大小">{{ formatSize(pictureVO.picSize) }}</a-descriptions-item>
              <a-descriptions-item label="分辨率">{{ pictureVO.picWidth + ' x ' + pictureVO.picHeight
              }}</a-descriptions-item>
              <a-descriptions-item label="比例">{{ pictureVO.picScale }}</a-descriptions-item>
              <a-descriptions-item label="分类"><a-tag color="pink" :bordered="false">
                  {{ pictureVO.category || '默认' }}
                </a-tag></a-descriptions-item>
              <a-descriptions-item label="标签">
                <a-tag v-for="tag in (pictureVO.tags || ['暂无'])" color="cyan" :bordered="false">
                  {{ tag }}
                </a-tag>
              </a-descriptions-item>
              <a-descriptions-item label="主色调" v-if="pictureVO.picColor">
                <div :style="{
                  backgroundColor: pictureVO.picColor,
                  width: '20px',
                  height: '20px',
                  marginTop: '1px',
                }"></div>
              </a-descriptions-item>
            </a-descriptions>
            <a-space>
              <a-button type="link" size="large" @click="download">
                <template #icon>
                  <CloudDownloadOutlined />
                </template>
                下载
              </a-button>
              <a-button type="link" size="large" href="https://github.com/wudirr" target="_blank">
                <template #icon>
                  <GithubOutlined />
                </template>
                赞助
              </a-button>
              <a-button type="link" size="large" @click="doShare">
                <template #icon>
                  <ShareAltOutlined />
                </template>
                分享
              </a-button>
            </a-space>
            <div style="margin-top: 28px;"></div>
            <a-space wrap>
              <a-button v-if="canEdit" type="default" @click="doEdit">
                编辑
                <template #icon>
                  <EditOutlined />
                </template>
              </a-button>
              <a-button v-if="canDelete" danger @click="doDelete">
                删除
                <template #icon>
                  <DeleteOutlined />
                </template>
              </a-button>
            </a-space>
            <a-typography-paragraph>
              <div class="art-deco-card-light">
                <div class="art-deco-content">
                  <div class="art-deco-title">
                    <span class="art-deco-emoji">🎨</span>
                    <span>视觉艺术馆</span>
                  </div>
                  <div class="art-deco-subtitle">
                    AI智能视觉识别 | 高清艺术画廊 | 创意无限分享
                  </div>
                  <div class="art-deco-tagline">
                    精致图像管理，让艺术触手可及
                  </div>
                </div>
                <div class="art-deco-decoration">
                  <div class="art-deco-pattern"></div>
                  <div class="art-deco-border"></div>
                </div>
              </div>
              <div class="art-deco-credit">
                <a href="https://github.com/wudirr" target="_blank" class="art-deco-link">创意设计师</a>
              </div>
            </a-typography-paragraph>
          </a-card>
        </div>
      </a-col>
    </a-row>
    <ShareModal :picture-url="currentUrl" ref="shareModalRef" />
    <div style="margin-top: 16px; font-size: 22px;" v-if="similarPictureList.length >= 1">
      <h3>猜您喜欢:</h3>
    </div>
    <a-list :grid="{ gutter: 16, xs: 2, sm: 2, md: 3, lg: 3, xl: 3, xxl: 4, xxxl: 3 }" :data-source="similarPictureList"
      v-if="similarPictureList.length >= 1" :loading="loading">
      <template #renderItem="{ item }">
        <a-list-item>
          <a-card hoverable style="width: 600px" class="responsive-card tag-hover-card">
            <template #cover>
              <div class="image-container">
                <img alt="加载中" :src="item.thumbUrl || item.fromUrl" class="responsive-image" />
              </div>
              <!-- 悬停时显示的标签层 -->
              <div class="tags-overlay">
                <div class="tags-content">
                  <!-- 标签列表 -->
                  <div class="tag-list" v-if="item.tags && item.tags.length > 0">
                    <div class="tag-row">
                      <span v-for="(tag, index) in item.tags" :key="index" class="tag-item">
                        {{ tag }}
                      </span>
                    </div>
                  </div>
                  <!-- 自定义前往按钮 -->
                  <div class="go-btn-container">
                    <button class="custom-go-btn" @click.stop="goToDetail(item.id)">
                      <span class="btn-text">前往</span>
                      <span class="btn-arrow">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </template>
          </a-card>
        </a-list-item>
      </template>
    </a-list>
  </div>
</template>

<script setup>
import request from '@/common/request';
import {
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  CloudDownloadOutlined,
  GithubOutlined,
  ShareAltOutlined
} from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import { onMounted, ref, createVNode, computed, watchEffect } from 'vue';
import { formatSize } from '@/common/formatUtil';
import { useUserLoginStore } from '@/stores/userLogin';
import { useRoute, useRouter } from 'vue-router';
import roleEnum from '@/common/roleEnum';
import { downloadImage } from '@/common/downloadUtil';
import ShareModal from './ShareModal.vue';
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission';
const similarPictureList = ref([]);
const props = defineProps({
  id: {
    type: String,
    required: true,
    default: ''
  }
})
const shareModalRef = ref();
const currentUrl = ref('')
const router = useRouter();
const pictureVO = ref({});
const user = ref({});
const route = useRoute();
const spaceId = ref(route.query.spaceId);
const permissionList = ref([]);
watchEffect(async () => {
  //获取相似图片列表
  if (!pictureVO.value?.tags || pictureVO.value?.tags?.length === 0) {
    return;
  }
  const res = await request.post('/api/picture/get/similar/tag', {
    tags: pictureVO.value.tags,
    id: pictureVO.value.id,
  })
  if (res?.code === 200) {
    similarPictureList.value = res.data;
  } else {
    message.error(`获取相似图片失败: ${res?.message}`)
  }
})
function checkPermission(permission) {
  return computed(() => {
    return (permissionList.value ?? []).includes(permission)
  })
}
const canEdit = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDelete = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_DELETE);
watchEffect(async () => {
  const res = await request.get('/api/picture/get/id', { id: props.id });
  if (res?.code === 200) {
    pictureVO.value = res.data;
    user.value = res.data.user;
    permissionList.value = res.data.permissions;
    permissionList.value = res.data.permissions;
  } else {
    message.error(`查询失败${res.message}`);
  }
})
const doEdit = () => {
  if (spaceId.value && spaceId.value !== '') {
    router.push('/uploadPicture?id=' + pictureVO.value.id + '&spaceId=' + spaceId.value)
  } else {
    router.push('/uploadPicture?id=' + pictureVO.value.id)
  }
}
const doShare = () => {
  currentUrl.value = `${window.location.protocol}//${window.location.host}/picture/${props.id}`
  if (shareModalRef.value) {
    shareModalRef.value.openModal();
  }
}
const doDelete = () => {
  Modal.confirm({
    title: '警告',
    icon: createVNode(ExclamationCircleOutlined),
    content: '您确认要删除这张图片',
    okText: '确认',
    cancelText: '取消',
    centered: true,
    onOk: deletePicture,
  });
}
const deletePicture = async () => {
  const res = await request.post('/api/picture/delete', { id: props.id });
  if (res?.code === 200) {
    message.success('删除成功');
    if (spaceId.value && spaceId.value !== '') {
      router.replace(`/space/${spaceId.value}`)
    } else {
      router.replace('/')
    }
  } else {
    message.error('删除失败')
  }
}
const download = () => {
  downloadImage(pictureVO.value.url, pictureVO.value.name);
}
const goToDetail = (id) => {
  router.push(`/picture/${id}`)
}
</script>

<style scoped>
/* 卡片样式 */

/* 毛玻璃效果容器 */
.glass-container {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 16px;
  margin-top: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.glass-container:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

/* 升级提示文本样式 */
.upgrade-text {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  line-height: 1.6;
}

.upgrade-text strong {
  color: #fff;
  font-weight: 500;
}

.upgrade-text a {
  color: #fff;
  text-decoration: underline;
  transition: color 0.3s ease;
}

.upgrade-text a:hover {
  color: #e6f7ff;
}

/* 卡片样式 */
.responsive-card {
  width: 100%;
  max-width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

/* 图片容器保持宽高比 */
.image-container {
  position: relative;
  width: 100%;
  padding-bottom: 75%;
  /* 4:3比例，可根据需要调整 */
  overflow: hidden;
}

.responsive-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

/* 为卡片容器添加悬停动画效果 */
.ant-card {
  width: 100%;
  height: 100%;
  transform: translateY(5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border-radius: 8px;
  overflow: hidden;
}

/* 鼠标悬停时的状态 */
.ant-card:hover {
  transform: translateY(0);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15);
}

/* 悬停时图片可以略微放大 */
.ant-card:hover .responsive-image {
  transform: scale(1.03);
}

/* 确保列表网格自适应 */
.ant-list-grid .ant-col {
  display: flex;
}

/* ====== 标签悬停效果 ====== */
.tag-hover-card .image-container {
  position: relative;
  overflow: hidden;
}

/* 标签遮罩层 - 默认隐藏 */
.tags-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.75);
  opacity: 0;
  transition: opacity 0.3s ease;
  display: flex;
  align-items: center;
  /* 垂直居中 */
  justify-content: center;
  /* 水平居中 */
  padding: 20px;
  box-sizing: border-box;
  backdrop-filter: blur(3px);
}

/* 悬停时显示标签层 */
.tag-hover-card:hover .tags-overlay {
  opacity: 1;
}

/* 标签内容容器 - 居中显示 */
.tags-content {
  width: 100%;
  max-width: 90%;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  /* 标签和按钮之间的间距 */
}

/* 标签列表容器 */
.tag-list {
  width: 100%;
  display: flex;
  justify-content: center;
}

/* 标签行 */
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  max-width: 100%;
}

/* 单个标签样式 */
.tag-item {
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: white;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 20px;
  backdrop-filter: blur(4px);
  transition: all 0.2s ease;
  font-weight: 400;
  white-space: nowrap;
  cursor: default;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.tag-item:hover {
  background-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 更多标签指示器 */
.more-tags {
  background-color: rgba(24, 144, 255, 0.7) !important;
  border-color: rgba(24, 144, 255, 0.5) !important;
}

/* 自定义前往按钮容器 */
.go-btn-container {
  width: 100%;
  display: flex;
  justify-content: center;
}

/* 自定义前往按钮样式 - 磨砂毛玻璃效果 */
.custom-go-btn {
  background: rgba(255, 255, 255, 0.15);
  /* 半透明白色背景 */
  backdrop-filter: blur(10px) saturate(180%);
  /* 毛玻璃效果 */
  -webkit-backdrop-filter: blur(10px) saturate(180%);
  /* Safari兼容 */
  border: 1px solid rgba(255, 255, 255, 0.3);
  /* 半透明边框 */
  border-radius: 30px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  padding: 12px 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 140px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.15),
    /* 外层阴影 */
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  /* 内层高光 */
  position: relative;
  overflow: hidden;
}

/* 按钮发光效果 */
.custom-go-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg,
      transparent,
      rgba(255, 255, 255, 0.1),
      transparent);
  transition: left 0.6s ease;
}

/* 按钮悬停效果 */
.custom-go-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  /* 悬停时更亮 */
  backdrop-filter: blur(12px) saturate(200%);
  -webkit-backdrop-filter: blur(12px) saturate(200%);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
  box-shadow:
    0 8px 30px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.custom-go-btn:hover::before {
  left: 100%;
}

/* 按钮点击效果 */
.custom-go-btn:active {
  transform: translateY(0);
  background: rgba(255, 255, 255, 0.2);
  transition: transform 0.1s ease;
}

/* 按钮文字 */
.btn-text {
  letter-spacing: 1px;
  position: relative;
  z-index: 1;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .custom-go-btn {
    padding: 10px 24px;
    font-size: 14px;
    min-width: 120px;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }
}

@media (max-width: 480px) {
  .custom-go-btn {
    padding: 8px 20px;
    font-size: 13px;
    min-width: 100px;
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
}

.art-deco-card-light {
  position: relative;
  margin-top: 24px;
  padding: 28px;
  background: linear-gradient(145deg, #f5f5f0, #e8e8dc);
  border-radius: 16px;
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.art-deco-card-light:hover {
  transform: translateY(-3px);
  box-shadow:
    0 15px 40px rgba(0, 0, 0, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.art-deco-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.art-deco-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(212, 175, 55, 0.08) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(212, 175, 55, 0.06) 0%, transparent 50%);
  opacity: 0.6;
}

.art-deco-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 2px solid rgba(212, 175, 55, 0.2);
  border-radius: 16px;
  pointer-events: none;
}

.art-deco-content {
  position: relative;
  z-index: 1;
  color: #333;
}

.art-deco-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: 'Playfair Display', serif;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 12px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.art-deco-emoji {
  font-size: 28px;
  animation: artDecoBounce 3s ease-in-out infinite;
}

@keyframes artDecoBounce {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-5px);
  }
}

.art-deco-subtitle {
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
  opacity: 0.8;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
}

.art-deco-tagline {
  font-family: 'Lato', sans-serif;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.3px;
  opacity: 0.75;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
}

.art-deco-credit {
  margin-top: 16px;
  font-size: 11px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 6px;
}

.art-deco-link {
  color: #f1dc95;
  text-decoration: none;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.2);
  transition: all 0.3s ease;
}

.art-deco-link:hover {
  background: rgba(212, 175, 55, 0.15);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(212, 175, 55, 0.15);
}

/* 装饰性几何图案 - 浅色版本 */
.art-deco-card-light::before {
  content: '';
  position: absolute;
  top: -20px;
  right: -20px;
  width: 120px;
  height: 120px;
  background:
    radial-gradient(circle, rgba(212, 175, 55, 0.08) 0%, transparent 70%),
    linear-gradient(45deg, transparent 48%, rgba(212, 175, 55, 0.05) 50%, transparent 52%);
  border-radius: 50%;
  opacity: 0.6;
  transform: rotate(15deg);
}

.art-deco-card-light::after {
  content: '';
  position: absolute;
  bottom: -30px;
  left: -30px;
  width: 100px;
  height: 100px;
  background:
    linear-gradient(135deg, transparent 40%, rgba(212, 175, 55, 0.04) 50%, transparent 60%),
    radial-gradient(circle, rgba(212, 175, 55, 0.06) 0%, transparent 60%);
  opacity: 0.5;
  transform: rotate(-10deg);
}
</style>