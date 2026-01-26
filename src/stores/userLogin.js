import {
    ref,
} from 'vue'
import {
    defineStore
} from 'pinia'
import roleEnum from '@/common/roleEnum'

export const useUserLoginStore = defineStore('userLogin', () => {
    const loginUser = ref({
        userName: '未登录',
        userRole: roleEnum.NO_LOGIN
    })
    function getUser() {
        //TODO 之后修改成远程请求登录
        setTimeout(() => {
            loginUser.value = {
                userName: 'zelin',
                userRole: roleEnum.IS_ADMIN,
            }
        },3000)
    }
    return {
        loginUser,
        getUser
    }
})