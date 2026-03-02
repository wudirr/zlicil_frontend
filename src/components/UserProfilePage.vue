<template>
  <div id="userProfilePage">
    <div class="page-header">
      <button class="back-btn" @click="goBack">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        返回
      </button>
      <h2 class="page-title">个人中心</h2>
    </div>
    
    <div class="profile-container">
      <div class="profile-card avatar-card">
        <div class="avatar-section">
          <div class="avatar-wrapper" @click="triggerUpload">
            <img 
              v-if="userForm.userAvatar" 
              
              :src="userForm.userAvatar" 
              alt="用户头像" 
              class="avatar-image"
            />
            <div v-else class="avatar-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div class="avatar-overlay">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
              <span>更换头像</span>
            </div>
          </div>
          <input 
            ref="fileInput"
            type="file" 
            accept="image/*" 
            class="file-input"
            @change="handleAvatarChange"
          />
        </div>
        <p class="avatar-hint">点击上传头像</p>
        <div class="upload-rules">
          <p class="rules-title">支持格式：</p>
          <p class="rules-content">JPG、PNG、GIF、WebP</p>
          <p class="rules-title">大小限制：</p>
          <p class="rules-content">不超过 5MB</p>
        </div>
      </div>
      
      <div class="profile-card form-card">
        <h3 class="form-title">基本信息</h3>
        
        <div class="form-group">
          <label class="form-label">账号</label>
          <input 
            v-model="userForm.userAccount" 
            type="text" 
            class="form-input form-input--disabled"
            disabled
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input  
            v-model="userForm.userName" 
            type="text" 
            class="form-input"
            placeholder="请输入用户名"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">个人简介</label>
          <textarea 
            v-model="userForm.userProfile" 
            class="form-textarea"
            placeholder="介绍一下自己吧~"
            rows="4"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label class="form-label">角色</label>
          <div class="role-badge">
            <svg v-if="userForm.userRole === 'admin'" class="role-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"/>
            </svg>
            <svg v-else class="role-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>{{ userForm.userRole === 'admin' ? '管理员' : '普通用户' }}</span>
          </div>
        </div>
        
        <div class="form-actions">
          <AppButton type="primary" :loading="saving" @click="handleSave">
            <svg v-if="!saving" class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            保存修改
          </AppButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserLoginStore } from '@/stores/userLogin';
import { message } from 'ant-design-vue';
import request from '@/common/request';
import myAxios from '@/common/myAxios';
import AppButton from './ui/AppButton.vue';
import { useBackgroundImageStore } from '@/stores/backgroundImage';

const bgStore = useBackgroundImageStore();

const router = useRouter();
const userStore = useUserLoginStore();

const goBack = () => {
  router.back();
};

const fileInput = ref(null);
const saving = ref(false);

const userForm = reactive({
  id: '',
  userAccount: '',
  userName: '',
  userProfile: '',
  userRole: '',
  userAvatar: '',
});

onMounted(() => {
  const user = userStore.loginUser;
  if (!user || !user.id) {
    router.replace('/user/login');
    return;
  }
  
  userForm.id = user.id;
  userForm.userAccount = user.userAccount || '';
  userForm.userName = user.userName || '';
  userForm.userProfile = user.userProfile || '';
  userForm.userRole = user.userRole || '';
  userForm.userAvatar = user.userAvatar || '';
  
  if (userForm.userAvatar) {
    bgStore.setImage(userForm.userAvatar);
  }
});

onUnmounted(() => {
  bgStore.clearImage();
});

const triggerUpload = () => {
  fileInput.value?.click();
};

const handleAvatarChange = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    message.error('请选择图片文件');
    return;
  }
  
  if (file.size > 5 * 1024 * 1024) {
    message.error('图片大小不能超过 5MB');
    return;
  }
  
  try {
    const res = await request.uploadAvatar('/api/user/upload', file,userForm.id);
    if (res?.code === 200) {
      userForm.userAvatar = res.data.url;
      userStore.loginUser.userAvatar = res.data.url;
      message.success('头像上传成功');

    } else {
      message.error(res.data?.message || '头像上传失败');
    }
  } catch (error) {
    console.error('Upload failed:', error);
    message.error('头像上传失败');
  }
  
  event.target.value = '';
};

const handleSave = async () => {
  if (!userForm.userName?.trim()) {
    message.error('用户名不能为空');
    return;
  }
  
  saving.value = true;
  
  try {
    const res = await request.post('/api/user/update', {
      id: userForm.id,
      userAccount: userForm.userAccount,
      userName: userForm.userName,
      userProfile: userForm.userProfile,
      userRole: userForm.userRole,
    });
    
    if (res?.code === 200) {
      userStore.loginUser.userName = userForm.userName;
      userStore.loginUser.userProfile = userForm.userProfile;
      message.success('保存成功');
      //跳转页面
      router.push('/')
    } else {
      message.error(res?.message || '保存失败');
    }
  } catch (error) {
    console.error('Save failed:', error);
    message.error('保存失败');
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
#userProfilePage {
  max-width: 900px;
  margin: 0 auto;
  padding: 4px 16px;
  min-height: calc(100vh - 200px);
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 14px;
  cursor: pointer;
  transition: all var(--transition-fast);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: var(--text-primary);
}

.page-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.profile-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
}

.profile-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.avatar-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-section {
  position: relative;
}

.avatar-wrapper {
  position: relative;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.avatar-wrapper:hover {
  transform: scale(1.02);
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
}

.avatar-placeholder svg {
  width: 64px;
  height: 64px;
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.avatar-overlay svg {
  width: 32px;
  height: 32px;
  margin-bottom: 4px;
}

.avatar-overlay span {
  font-size: 13px;
}

.file-input {
  display: none;
}

.avatar-hint {
  margin-top: 12px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.upload-rules {
  margin-top: 16px;
  padding: 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  width: 100%;
}

.rules-title {
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 0 0 4px;
}


















.rules-content {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 8px;
}

.rules-content:last-child {
  margin-bottom: 0;
}
.form-title {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 12px 14px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-input:focus,
.form-textarea:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.form-input--disabled {
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  cursor: not-allowed;
}

.form-input--disabled:focus {
  border-color: var(--border-color);
  box-shadow: none;
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-textarea::placeholder,
.form-input::placeholder {
  color: var(--text-tertiary);
}

.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--text-primary);
}

.role-icon {
  width: 18px;
  height: 18px;
  color: var(--accent-primary);
}

.form-actions {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

.form-actions .app-button {
  min-width: 140px;
}

.btn-icon {
  width: 18px;
  height: 18px;
  margin-right: 6px;
}

@media (max-width: 1200px) {
  .profile-container {
    grid-template-columns: 220px 1fr;
    gap: 16px;
  }
  
  .profile-card {
    padding: 20px;
  }
  
  .avatar-wrapper {
    width: 120px;
    height: 120px;
  }
  
  .page-title {
    font-size: 24px;
  }
}

@media (max-width: 1024px) {
  .profile-container {
    grid-template-columns: 180px 1fr;
    gap: 12px;
  }
  
  .profile-card {
    padding: 16px;
  }
  
  .avatar-wrapper {
    width: 100px;
    height: 100px;
  }
  
  .avatar-placeholder svg {
    width: 48px;
    height: 48px;
  }
  
  .page-title {
    font-size: 22px;
  }
  
  .form-title {
    font-size: 18px;
  }
  
  .form-input {
    padding: 10px 14px;
    font-size: 14px;
  }
  
  .submit-btn {
    padding: 10px 24px;
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .profile-container {
    grid-template-columns: 1fr;
  }
  
  .avatar-card {
    order: -1;
  }
  
  #userProfilePage {
    padding: 12px;
    min-height: auto;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .avatar-wrapper {
    width: 120px;
    height: 120px;
  }
  
  .page-header {
    margin-bottom: 16px;
  }
}
</style>
