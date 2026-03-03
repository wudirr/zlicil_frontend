import HomeView from '@/views/HomeView.vue';
import roleEnum from './roleEnum';
import UserLayOut from '@/layout/UserLayOut.vue';
import UserLoginPage from '@/components/UserLoginPage.vue';
import UserRegisterPage from '@/components/UserRegisterPage.vue';
import UserProfilePage from '@/components/UserProfilePage.vue';
import ManagerUserPage from '@/components/ManagerUserPage.vue';
import {
    HomeOutlined,
    UserOutlined,
    UploadOutlined,
    PictureOutlined,
    PartitionOutlined,
    SearchOutlined,
} from '@ant-design/icons-vue';
import NoAuthPage from '@/components/NoAuthPage.vue';
import AddPicturePage from '@/components/AddPicturePage.vue';
import ManagerPicturePage from '@/components/ManagerPicturePage.vue';
import PictureDetailPage from '@/components/PictureDetailPage.vue';
import BatchAddPicturePage from '@/components/BatchAddPicturePage.vue';
import ManagerSpacePage from '@/components/ManagerSpacePage.vue';
import AddSpacePage from '@/components/AddSpacePage.vue';
import MySpace from '@/components/MySpace.vue';
import SpacePage from '@/components/SpacePage.vue';
import GetSimilarPicturePage from '@/components/GetSimilarPicturePage.vue';
import GetSimilarPictureByUrl from '@/components/GetSimilarPictureByUrl.vue';
import AnalyzePage from '@/components/analyze/AnalyzePage.vue';
import NotFound from '@/components/NotFound.vue';
import ManagerSpaceUserPage from '@/components/ManagerSpaceUserPage.vue';
const routes = [{
        path: '/',
        name: '主页',
        component: HomeView,
        icon: HomeOutlined,
        is_sider: true,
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
        path: '/manager/space',
        name: '管理空间',
        component: ManagerSpacePage,
        icon: PartitionOutlined,
        meta: {
            access: roleEnum.IS_ADMIN
        }
    },
    {
        path: '/manager/spaceUser',
        name: '成员管理',
        component: ManagerSpaceUserPage,
        is_hidden: true,
        meta: {
            access: roleEnum.IS_COMMON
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
        path: '/get/similar',
        name: '获取相似图片',
        component: GetSimilarPicturePage,
        is_hidden: true,
        meta: {
            access: roleEnum.IS_COMMON
        }
    },
    {
        path: '/addSpace',
        name: '创建空间',
        component: AddSpacePage,
        is_hidden: true,
        meta: {
            access: roleEnum.IS_COMMON
        }
    },
    {
        path: '/get/similar/url',
        name: '以图搜图',
        is_sider: true,
        icon: SearchOutlined,
        component: GetSimilarPictureByUrl,
        meta: {
            access: roleEnum.IS_COMMON
        }
    },
    {
        path: '/mySpace',
        name: '我的空间',
        component: MySpace,
        icon: UserOutlined,
        is_hidden: true,
        is_sider: true,
        meta: {
            access: roleEnum.IS_COMMON
        }
    },
    
    {
        path: '/space/:id',
        name: '空间详情',
        component: SpacePage,
        is_hidden: true,
        meta: {
            access: roleEnum.IS_COMMON
        },
        props: true
    },
    {
        path: '/noauth',
        name: '无权限界面',
        component: NoAuthPage,
        is_hidden: true,
    },
    {
        path: '/notFound',
        name: '页面走丢',
        component: NotFound,
        is_hidden: true,
    },
    {
        path: '/:pathMatch(.*)*',
        name: '404',
        component: NotFound,
        is_hidden: true,
    },
    {
        path: '/analyze',
        name: '分析页面',
        component: AnalyzePage,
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
            {
                path: '/user/profile',
                name: '个人中心',
                is_hidden: true,
                component: UserProfilePage,
            },
        ]
    },
];
export default routes;