import HomeView from '@/views/HomeView.vue';
import roleEnum from './roleEnum';
import UserLayOut from '@/layout/UserLayOut.vue';
import UserLoginPage from '@/components/UserLoginPage.vue';
import UserRegisterPage from '@/components/UserRegisterPage.vue';
import ManagerUserPage from '@/components/ManagerUserPage.vue';
import {
    HomeOutlined,
    UserOutlined,
    UploadOutlined,
    PictureOutlined
} from '@ant-design/icons-vue';
import NoAuthPage from '@/components/NoAuthPage.vue';
import AddPicturePage from '@/components/AddPicturePage.vue';
import ManagerPicturePage from '@/components/ManagerPicturePage.vue';
import PictureDetailPage from '@/components/PictureDetailPage.vue';
import BatchAddPicturePage from '@/components/BatchAddPicturePage.vue';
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
        path: '/manager/user',
        name: '管理用户',
        component: ManagerUserPage,
        icon: UserOutlined,
        meta: {
            access: roleEnum.IS_ADMIN
        }
    },
    {
        path: '/manager/picture',
        name: '管理图片',
        component: ManagerPicturePage,
        icon: PictureOutlined,
        meta: {
            access: roleEnum.IS_ADMIN
        }
    },
    {
        path: '/picture/:id',
        name: '查看图片',
        component: PictureDetailPage,
        is_hidden: true,
        meta: {
            access: roleEnum.IS_COMMON
        },
        props: true,
    },
    {
        path: '/uploadPicture',
        name: '上传图片',
        component: AddPicturePage,
        icon: UploadOutlined,
        meta: {
            access: roleEnum.IS_COMMON
        }
    },
    {
        path: '/uploadPicture/batch',
        name: '批量抓取图片',
        component: BatchAddPicturePage,
        is_hidden: true,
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