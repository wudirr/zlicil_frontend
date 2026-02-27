import Antd from 'ant-design-vue';
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'ant-design-vue/dist/reset.css';
import '@/styles/variables.css'
import App from './App.vue'
import router from './router'
import VueCropper from 'vue-cropper';
import 'vue-cropper/dist/index.css';
import AppToast from './components/AppToast.vue';

const app = createApp(App)

app.use(createPinia())
app.use(Antd)
app.use(router)
app.use(VueCropper)
app.component('AppToast', AppToast)
app.mount('#app')
