import {
    ref,
} from 'vue'
import {
    defineStore
} from 'pinia'
import roleEnum from '@/common/roleEnum'
import request from '@/common/request'

export const useUserLoginStore = defineStore('userLogin', () => {
    const loginUser = ref({
        userAccount: '未登录',
        userRole: roleEnum.NO_LOGIN
    })
    async function getUser() {
        //TODO 之后修改成远程请求登录
        const res = await request.get('/api/user/get/login')
        if(res.code === 200){
            loginUser.value = res.data;
        }
    }
    return {
        loginUser,
        getUser
    }
})