import roleEnum from "@/common/roleEnum";
import { useUserLoginStore } from "@/stores/userLogin";
function checkAccess(route){
    /* if (route.is_hidden) {
        return false;
    } */
    //如果没有对应的权限,默认就是NO_LOGIN
    if ((route.meta?.access ?? roleEnum.NO_LOGIN) === roleEnum.NO_LOGIN) {
        return true;
    }
    const needAccess = route.meta?.access;
    const user = useUserLoginStore().loginUser;
    const userRole = user?.userRole ?? roleEnum.NO_LOGIN;
    //如果需要管理员权限,并且当前的用户不是管理员,这个时候我们直接返回false
    if (needAccess === roleEnum.IS_ADMIN && userRole !== roleEnum.IS_ADMIN) {
        return false;
    }
    //如果需要普通用户权限,只要用户是未登录我们就返回false
    //其他情况要么就是普通用户,要么是管理员,我们返回true
    if (needAccess === roleEnum.IS_COMMON && userRole === roleEnum.NO_LOGIN) {
        return false;
    }
    //如果既不需要管理员,也不需要普通用户,我们直接返回true
    return true;
}
export default checkAccess;