import HomeView from '@/views/HomeView.vue';
import roleEnum from './roleEnum';
import UserLayOut from '@/layout/UserLayOut.vue';
import UserLoginPage from '@/components/UserLoginPage.vue';
import UserRegisterPage from '@/components/UserRegisterPage.vue';
import ManagerUserPage from '@/components/ManagerUserPage.vue';
import {
    HomeOutlined,
    AppstoreOutlined
} from '@ant-design/icons-vue';
import NoAuthPage from '@/components/NoAuthPage.vue';
const routes = [{
        path: '/',
        name: '主页',
        component: HomeView,
        icon: HomeOutlined,
        meta: {
            access: roleEnum.NO_LOGIN
        }
    },
    {
        path: '/manager',
        name: '管理用户',
        component: ManagerUserPage,
        icon: AppstoreOutlined,
        meta: {
            access: roleEnum.IS_ADMIN
        }
    },
    {
        path: '/noauth',
        name: '无权限界面',
        component: NoAuthPage,
        is_hidden: true,
    },
    {
        path: '/user',
        name: '用户',
        is_hidden: true,
        component: UserLayOut,
        children: [{
                path: '/user/login',
                name: '登录页面',
                is_hidden: true,
                component: UserLoginPage,
            },
            {
                path: '/user/register',
                name: '注册界面',
                is_hidden: true,
                component: UserRegisterPage,
            },
        ]
    },
];
export default routes;