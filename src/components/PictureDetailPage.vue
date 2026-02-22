<template>
  <div id="pictureDetailPage">
    <a-row :gutter="[16, 16]">
      <a-col :sm="24" :md="16" :large="16" :xl="16">
        <a-card title="图片预览">
          <a-image :src="pictureVO.url" style="max-height: 600px;object-fit: cover;" />
        </a-card>
      </a-col>
      <a-col :sm="24" :md="8" :large="8" :xl="8">
        <a-card>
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
        </a-card>
      </a-col>
    </a-row>
    <ShareModal :picture-url="currentUrl" ref="shareModalRef" />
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
import { onMounted, ref, createVNode, computed } from 'vue';
import { formatSize } from '@/common/formatUtil';
import { useUserLoginStore } from '@/stores/userLogin';
import { useRoute, useRouter } from 'vue-router';
import roleEnum from '@/common/roleEnum';
import { downloadImage } from '@/common/downloadUtil';
import ShareModal from './ShareModal.vue';
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission';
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
function checkPermission(permission) {
    return computed(() => {
        return (permissionList.value ?? []).includes(permission)
    })
}
const canEdit = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDelete = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_DELETE);
onMounted(async () => {
  const res = await request.get('/api/picture/get/id', { id: props.id });
  if (res?.code === 200) {
    pictureVO.value = res.data;
    user.value = res.data.user;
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
</script>

<style scoped></style>