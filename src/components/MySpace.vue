<template>
    <div id="mySpace">
        <h2>正在跳转....</h2>
    </div>
</template>

<script setup>
import request from '@/common/request';
import roleEnum from '@/common/roleEnum';
import { useUserLoginStore } from '@/stores/userLogin';
import { message } from 'ant-design-vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();
const checkUserSpace = async () => {
    //首先判断当前用户是否登录
    const user = useUserLoginStore().loginUser;
    if (user.id === '' || !user.id || user.userRole === roleEnum.NO_LOGIN) {
        //这个时候跳转到登录页面
        router.replace('/user/login');
        return;
    }
    //然后判断当前用户是否拥有空间,如果没有跳转到创建空间界面
    const searchParams = ref({
        "current": 1,
        "pageSize": 1,
        "spaceType": 0,
        "userId": user.id
    })
    const res = await request.post('/api/space/get/list/vo',searchParams.value);
    if(res?.code === 200){
        if(res?.data?.records.length <= 0){
            //这个时候跳转到创建空间页面
            router.replace('/addSpace');
        }else{
            //跳转到空间页面
            router.replace(`/space/${res?.data?.records[0].id}`)
        }
    }else{
        message.warn('请先创建空间')
    }
}
onMounted(() => {
    //页面加载的时候调用函数
    checkUserSpace();
})
</script>

<style scoped></style>