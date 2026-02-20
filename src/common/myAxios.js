import axios from "axios";
import { useRouter } from "vue-router";

const myAxios = axios.create({
  baseURL: 'http://localhost:9091',
  withCredentials: true
});
const router = useRouter();
// 添加请求拦截器
myAxios.interceptors.request.use(function (config) {
    // 在发送请求之前做些什么
    return config;
  }, function (error) {
    // 对请求错误做些什么
    console.log('请求错误!');
    return Promise.reject(error);
  });

// 添加响应拦截器
myAxios.interceptors.response.use(function (response) {
    // 2xx 范围内的状态码都会触发该函数。
    // 对响应数据做点什么
    //showToast({ message: '请求成功', type: 'success', duration: 800 });
    console.log('正常响应' + response.data)
    if(response.data.code === 40101){
      window.location.href = '/noauth';
    }
    return response.data;
  }, function (error) {
    // 超出 2xx 范围的状态码都会触发该函数。
    // 对响应错误做点什么
    console.log('响应错误!:' + error.message);
    if(error.message.includes('401')){
      const direct = window.location.href;
      window.location.href = `user/loginPage/?redirect=${direct}`;
    }
    return Promise.reject(error);
  });
  // ensure defaults as well (redundant but explicit)
  /* myAxios.defaults.withCredentials = true; */

  export default myAxios;