<template>
  <div id="userRegisterPage" class="auth-wrapper">
    <AppToast ref="toastRef" />
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
            <line x1="12" y1="22.08" x2="12" y2="12"/>
          </svg>
        </div>
        <div class="auth-title-group">
          <h1 class="auth-title">创建账号</h1>
          <p class="auth-subtitle">注册一个新账户</p>
        </div>
      </div>
      
      <form class="auth-form" @submit.prevent="handleSubmit" @keydown.enter="handleSubmit">
        <div class="form-group">
          <label class="form-label" for="register-account">账号</label>
          <div class="input-wrapper" :class="{ 'input-error': accountError }">
            <svg class="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <input 
              id="register-account"
              v-model="formState.userAccount" 
              type="text" 
              placeholder="请输入账号 (4-10位)"
              class="form-input"
              autocomplete="username"
              required
              @input="clearError"
            />
          </div>
          <span v-if="accountError" class="error-message">{{ accountError }}</span>
        </div>
        
        <div class="form-group">
          <label class="form-label" for="register-password">密码</label>
          <div class="input-wrapper" :class="{ 'input-error': passwordError }">
            <svg class="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input 
              id="register-password"
              v-model="formState.userPassword" 
              :type="showPassword ? 'text' : 'password'" 
              placeholder="请输入密码 (8-16位)"
              class="form-input"
              autocomplete="new-password"
              required
              @input="clearError"
            />
            <button type="button" class="toggle-password" @click="showPassword = !showPassword" :aria-label="showPassword ? '隐藏密码' : '显示密码'">
              <svg v-if="!showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <span v-if="passwordError" class="error-message">{{ passwordError }}</span>
        </div>
        
        <div class="form-group">
          <label class="form-label" for="register-confirm">确认密码</label>
          <div class="input-wrapper" :class="{ 'input-error': confirmError }">
            <svg class="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input 
              id="register-confirm"
              v-model="formState.checkPassword" 
              :type="showConfirmPassword ? 'text' : 'password'" 
              placeholder="请再次输入密码"
              class="form-input"
              autocomplete="new-password"
              required
              @input="clearError"
            />
            <button type="button" class="toggle-password" @click="showConfirmPassword = !showConfirmPassword" :aria-label="showConfirmPassword ? '隐藏密码' : '显示密码'">
              <svg v-if="!showConfirmPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <span v-if="confirmError" class="error-message">{{ confirmError }}</span>
        </div>
        
        <button type="submit" class="submit-btn" :disabled="loading">
          <span v-if="loading" class="loader"></span>
          <span v-else>注 册</span>
        </button>
        
        <div class="form-tips">
          <span>已有账号？</span>
          <router-link to="/user/login" class="link">直接登录</router-link>
        </div>
      </form>
    </div>
    
    <div class="auth-decoration">
      <div class="decoration-shape shape-1"></div>
      <div class="decoration-shape shape-2"></div>
      <div class="decoration-shape shape-3"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/common/request'

const router = useRouter()
const toastRef = ref(null)

const formState = reactive({
  userAccount: '',
  userPassword: '',
  checkPassword: ''
})

const loading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const accountError = ref('')
const passwordError = ref('')
const confirmError = ref('')

const clearError = () => {
  accountError.value = ''
  passwordError.value = ''
  confirmError.value = ''
}

const showToast = (message, type = 'error') => {
  toastRef.value?.show(message, type)
}

const handleSubmit = async () => {
  const { userAccount, userPassword, checkPassword } = formState
  
  if (userAccount.length < 4 || userAccount.length > 10) {
    accountError.value = '账号长度需为 4-10 位'
    showToast('账号不符合要求 (4-10位)')
    return
  }
  
  if (userPassword.length < 8 || userPassword.length > 16) {
    passwordError.value = '密码长度需为 8-16 位'
    showToast('密码不符合要求 (8-16位)')
    return
  }
  
  if (userPassword !== checkPassword) {
    confirmError.value = '两次输入的密码不一致'
    showToast('两次输入密码不一致')
    return
  }
  
  loading.value = true
  
  try {
    const res = await request.post('/api/user/register', {
      userAccount,
      userPassword,
      checkPassword
    })
    
    if (res?.code === 200) {
      showToast('注册成功', 'success')
      setTimeout(() => {
        router.replace('/user/login')
      }, 1000)
    } else {
      showToast(`注册失败: ${res?.message || '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--bg-primary);
  position: relative;
  overflow: hidden;
}

.auth-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.decoration-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
}

.shape-1 {
  width: 500px;
  height: 500px;
  background: var(--accent-primary);
  opacity: 0.08;
  top: -200px;
  right: -150px;
  animation: float 20s ease-in-out infinite;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: var(--accent-secondary);
  opacity: 0.06;
  bottom: -150px;
  left: -100px;
  animation: float 25s ease-in-out infinite reverse;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: var(--accent-tertiary);
  opacity: 0.05;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 15s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(30px, 30px); }
}

@keyframes pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.15); }
}

@media (prefers-reduced-motion: reduce) {
  .decoration-shape,
  .auth-card,
  .input-wrapper,
  .submit-btn,
  .toggle-password,
  .link {
    animation: none;
    transition: none;
  }
}

.auth-card {
  width: 100%;
  max-width: 480px;
  padding: 48px 44px;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  position: relative;
  z-index: 1;
  animation: slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}

.auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
  text-align: center;
}

.auth-logo {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border-radius: 20px;
  color: white;
  box-shadow: 0 12px 32px rgba(225, 112, 85, 0.25);
}

.auth-title-group {
  flex: 1;
}

.auth-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.5px;
}

.auth-subtitle {
  font-family: var(--font-body);
  font-size: 15px;
  color: var(--text-tertiary);
  margin: 8px 0 0 0;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 18px;
  background: var(--bg-tertiary);
  border: 1.5px solid var(--border-color);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 4px rgba(225, 112, 85, 0.1);
}

.input-wrapper.input-error {
  border-color: #ef4444;
}

.input-wrapper.input-error:focus-within {
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

.error-message {
  font-family: var(--font-body);
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
}

.input-icon {
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  padding: 16px 0;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-body);
  font-size: 15px;
  color: var(--text-primary);
}

.form-input::placeholder {
  color: var(--text-tertiary);
}

.toggle-password {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.toggle-password:hover {
  color: var(--text-primary);
}

.toggle-password:focus {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}

.form-input:focus {
  outline: none;
}

.submit-btn {
  width: 100%;
  padding: 16px;
  background: var(--accent-primary);
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 54px;
  letter-spacing: 1px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(225, 112, 85, 0.35);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loader {
  width: 22px;
  height: 22px;
  border: 2.5px solid rgba(255, 255, 255, 0.25);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.form-tips {
  display: flex;
  justify-content: center;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-tertiary);
}

.link {
  margin-left: 6px;
  color: var(--accent-primary);
  text-decoration: none;
  font-weight: 500;
  padding: 2px 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.link:hover {
  text-decoration: underline;
}

.link:focus {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}

@media (max-width: 480px) {
  .auth-card {
    padding: 36px 24px;
  }
  
  .auth-logo {
    width: 56px;
    height: 56px;
  }
  
  .auth-title {
    font-size: 24px;
  }
}
</style>
