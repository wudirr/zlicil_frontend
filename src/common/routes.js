import HomeView from '@/views/HomeView.vue';

const routes = [{
        path: '/',
        name: 'home',
        component: HomeView,
    },
    {
        path: '/about',
        name: 'about',
        // route level code-splitting
        // this generates a separate chunk (About.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import('../views/AboutView.vue'),
    },
    /* {
        path: '/adminView',
        name: '管理员界面',
        is_hidden: true,
        component: AdminView,
        //表示这个路由的信息,需要管理员权限
        meta: {
            access: roleEnum.IS_ADMIN
        }
    }, */
    /* {
        path: '/user',
        name: '用户',
        is_hidden: true,
        component: UserLayOut,
        children:[
            {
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
    }, */
];
export default routes;