import router from '@/router'
import roleEnum from '@/common/roleEnum'
import checkAccess from './checkAccess';
import { useUserLoginStore } from '@/stores/userLogin';
//完成自动登录逻辑
export default router.beforeEach(async (to, from, next) => {
    //打印用户信息
    console.log(`用户登录信息:${useUserLoginStore().loginUser?.userName ?? '未登录'}`);
    //获取登录用户
    const loginUser = useUserLoginStore().loginUser;
    if (!loginUser || loginUser ?.userRole === roleEnum.NO_LOGIN && !to.path.includes('/login') && !to.path.includes('/register')) {
        //先进行自动登录
        await useUserLoginStore().getUser();
    }
    const currentUser = useUserLoginStore().loginUser;
    const needAccess = to.meta ?.access ?? roleEnum.NO_LOGIN;
    if (needAccess !== roleEnum.NO_LOGIN) {
        if (!currentUser || currentUser.userRole === roleEnum.NO_LOGIN) {
            //这个时候跳转到登录页
            return next(`/user/login?redirect=${from.path}`);
        }
    }
    //如果用户访问了没有权限的页面
    if (!checkAccess(to)) {
        //跳转到noauth界面
        return next('/noauth');
    }
    return next();
})