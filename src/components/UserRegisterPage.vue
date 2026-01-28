<template>
  <div id="userRegisterPage" class="auth-wrapper">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo">云</div>
        <div class="auth-title-group">
          <div class="auth-title">智能云图库</div>
          <div class="auth-subtitle">创建您的企业账号，开启智能云体验</div>
        </div>
      </div>

      <a-form :model="formState" name="register" autocomplete="off" layout="vertical" @finish="onFinish"
        @finishFailed="onFinishFailed">
        <a-form-item label="账号" name="userAccount" :rules="[{ required: true, message: '账号长度 4 - 10 位' }]">
          <a-input v-model:value="formState.userAccount" placeholder="请输入账号" size="large" />
        </a-form-item>

        <a-form-item label="密码" name="userPassword" :rules="[{ required: true, message: '密码长度 8 - 16 位' }]">
          <a-input-password v-model:value="formState.userPassword" placeholder="请输入密码" size="large" />
        </a-form-item>

        <a-form-item label="确认密码" name="checkPassword" :rules="[{ required: true, message: '请再次输入密码' }]">
          <a-input-password v-model:value="formState.checkPassword" placeholder="请再次输入密码" size="large" />
        </a-form-item>

        <div class="tips">
          <span>已经有账号？</span>
          <RouterLink to="/user/login">直接登录</RouterLink>
        </div>

        <a-form-item class="submit-item">
          <a-button type="primary" html-type="submit" size="large" block>
            注册
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
const formState = reactive({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
});
const router = useRouter();
const onFinish = async values => {
  if (formState.userAccount.length < 4 || formState.userAccount.length > 10) {
    message.error('账号不符合要求')
    return;
  }
  if (formState.userPassword.length < 8 || formState.userPassword.length > 16) {
    message.error('密码不符合要求')
    return;
  }
  if (formState.userPassword !== formState.checkPassword) {
    message.error('两次输入密码不一致');
    return;
  }
  const res = await request.post('/api/user/register', values);
  if (res?.code === 200) {
    message.success('注册成功');
    router.replace({
      path: '/user/login'
    })
  } else {
    message.error(`注册失败:${res.message}`)
  }
};
const onFinishFailed = errorInfo => {
  message.error('注册失败')
};
</script>

<style scoped>
.auth-wrapper {
  width: 100%;
}

.auth-card {
  width: 100%;
  padding: 32px 32px 28px;
  border-radius: 20px;
  background: linear-gradient(135deg,
      rgba(255, 255, 255, 0.78),
      rgba(255, 255, 255, 0.32));
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.22);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-sizing: border-box;
}

.auth-header {
  display: flex;
  align-items: center;
  margin-bottom: 28px;
}

.auth-logo {
  width: 42px;
  height: 42px;
  border-radius: 16px;
  background: linear-gradient(135deg, #7dd3fc, #a855f7);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 20px;
  box-shadow: 0 10px 25px rgba(56, 189, 248, 0.45);
}

.auth-title-group {
  margin-left: 12px;
}

.auth-title {
  font-size: 22px;
  font-weight: 600;
  color: #0f172a;
}

.auth-subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: #64748b;
}

.tips {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
  font-size: 13px;
  color: #64748b;
}

.tips a {
  margin-left: 4px;
  color: #2563eb;
  text-decoration: none;
}

.tips a:hover {
  color: #1d4ed8;
}

.submit-item {
  margin-top: 12px;
}

@media (max-width: 480px) {
  .auth-card {
    padding: 24px 20px 22px;
    border-radius: 16px;
  }
}
</style>