<template>
  <div id="managerUser" style="max-width: 1440px; margin: 0 auto;">
    <a-space>
      <a-input v-model:value="searchParams.id" placeholder="请输入id" style="max-width: 240px" @press-enter="doSearch"/>
      <span></span>
      <a-input v-model:value="searchParams.userName" placeholder="请输入昵称" style="max-width: 240px" @press-enter="doSearch"/>
      <a-button type="primary" @click="doSearch">搜索</a-button>
    </a-space>
    <div style="margin-bottom: 16px;"></div>
    <a-table :columns="columns" :data-source="data" :pagination @change="doChange">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'userAccount'">
          {{ record.userAccount }}
        </template>
        <template v-else-if="column.key === 'userName'">
          {{ record.userName }}
        </template>
        <template v-else-if="column.key === 'userAvatar'">
          <a-image :src="record.userAvatar" style="width: 64px;">
          </a-image>
        </template>
        <template v-else-if="column.key === 'userProfile'">
          {{ record.userProfile }}
        </template>
        <template v-else-if="column.key === 'userRole'">
          <span>
            <a-tag v-if="record.userRole === 'admin'" color="green">
              管理员
            </a-tag>
            <a-tag v-else-if="record.userRole === 'user'" color="blue">
              用户
            </a-tag>
          </span>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-button type="primary" danger ghost @click="doDelete(record.id)">
            删除
          </a-button>
        </template>
      </template>
    </a-table>
  </div>
  
</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';

const columns = [
  {
    title: 'id',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: '账号',
    dataIndex: 'userAccount',
    key: 'userAccount',
  },
  {
    title: '用户昵称',
    dataIndex: 'userName',
    key: 'userName',
  },
  {
    title: '头像',
    dataIndex: 'userAvatar',
    key: 'userAvatar',
  },
  {
    title: '简述',
    dataIndex: 'userProfile',
    key: 'userProfile',
  },
  {
    title: '身份',
    key: 'userRole',
    dataIndex: 'userRole',
  },
  {
    title: 'Action',
    key: 'action',
  },
];
const data = ref([

]);
const searchParams = ref({
  "current": 1,
  "id": '',
  "pageSize": 10,
  "sortField": "",
  "sortOrder": "",
  "userName": "",
  "userProfile": "",
  "userRole": ""
})
const pagination = computed(() => {
  return {
    current: searchParams.value.current,
    total: total.value,
    pageSize: searchParams.value.pageSize,
    'show-size-changer': true,
    showTotal: (total) => `共${total}条`
  }
})
const total = ref();
onMounted(async () => {
  loadData();
})
const loadData = async () => {
  const res = await request.post('/api/user/list/page', searchParams.value)
  if (res.code === 200) {
    message.success('查询成功');
    data.value = res.data.records;
    total.value = res.data.total;
  } else {
    message.error('查询失败')
  }
}
const doDelete = async (id) => {
  if(data.value.length === 1){
    const res = await request.post('/api/user/delete',{ id })
    if(res.code === 200){
      message.success('删除成功');
      const current = searchParams.value.current;
      searchParams.value.current = current - 1;
      loadData();
    }else{
      message.error('删除失败')
    }
  }else{
    const res = await request.post('/api/user/delete',{ id })
    if(res.code === 200){
      message.success('删除成功');
      loadData();
    }else{
      message.error('删除失败')
    }
  }
}
const doChange = (pagination) => {
  searchParams.value.current = pagination.current;
  searchParams.value.pageSize = pagination.pageSize;
  loadData();
}
const doSearch = () => {
  searchParams.value.current = 1;
  loadData();
}
</script>