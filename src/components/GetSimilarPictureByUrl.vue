<template>
    <div id="getSimilarPicturePage">
        <div style="text-align: center; margin-bottom: 16px;">
            <h1 class="title">以图搜图</h1>
            <p class="subtitle">该功能还待优化,出现某些图片搜索不到属于正常情况</p>
            <div class="search-wrapper">
                <AppInput 
                    v-model="url" 
                    placeholder="请输入图片url" 
                    size="large"
                    @keydownEnter="getSimilar"
                    :allow-clear="true"
                >
                    <template #prefix>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8"/>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        </svg>
                    </template>
                    <template #suffix>
                        <AppButton type="primary" size="small" @click="getSimilar">
                            搜索
                        </AppButton>
                    </template>
                </AppInput>
            </div>
        </div>
        <div class="original-section" v-if="pictureUrl">
            <h3>原图:</h3>
            <img :src="pictureUrl" class="original-image" alt="原图" />
        </div>
        
        <h3 class="similar-section-title" v-if="pictureUrl">相似图片:</h3>
        
        <div v-if="loading" class="loading-wrapper">
            <span class="loading-text">加载中...</span>
        </div>
        
        <div v-else-if="similarPictureList.length > 0" class="similar-grid">
            <div 
                v-for="(item, index) in similarPictureList" 
                :key="item.id"
                class="similar-card"
                @click="goToDetail(item.id)"
                :style="{ animationDelay: `${index * 0.08}s` }"
            >
                <div class="similar-image-wrapper">
                    <img :src="item.thumbUrl || item.fromUrl" :alt="item.name" />
                    <div class="similar-overlay">
                        <div class="hover-content">
                            <div class="tags-section" v-if="item.tags && item.tags.length > 0">
                                <div class="tags-wrapper">
                                    <span 
                                        v-for="(tag, idx) in (item.tags || []).slice(0, 3)" 
                                        :key="idx" 
                                        class="tag"
                                    >
                                        {{ tag }}
                                    </span>
                                </div>
                            </div>
                            <div class="action-buttons">
                                <a :href="item.fromUrl" target="_blank" class="view-btn" @click.stop>
                                    <span class="btn-text">跳转</span>
                                </a>
                                <button class="view-btn" @click.stop="download(item.thumbUrl)">
                                    <span class="btn-text">下载</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { downloadImage } from '@/common/downloadUtil';
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppInput from '@/components/ui/AppInput.vue';
import AppButton from '@/components/ui/AppButton.vue';

const router = useRouter();

const url = ref('');
const pictureUrl = ref();
const similarPictureList = ref([]);
const loading = ref(false)
const getSimilar = async () => {
    if(!url.value || (!url.value.includes('http') && !url.value.includes('https'))){
        message.error('请填写正确的url')
        return;
    }
    loading.value = true
    pictureUrl.value = url.value;
    const listRes = await request.get('/api/picture/get/similar/url', { url: pictureUrl.value });
    if (listRes?.code === 200) {
        similarPictureList.value = listRes?.data;
        loading.value = false;
    } else {
        message.error(`获取相似图片失败:${listRes?.message}`)
        loading.value = false;
    }
}
const download = (url) => {
    downloadImage(url, '相似图片')
}

const goToDetail = (id) => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    router.push(`/picture/${id}`)
}
</script>

<style scoped>
.title {
    text-align: center;
    margin-bottom: 8px;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 700;
    color: var(--text-primary);
}

.subtitle {
    text-align: center;
    margin-bottom: 24px;
    font-family: var(--font-body);
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
}

.search-wrapper {
    display: flex;
    justify-content: center;
    max-width: 1000px;
    margin: 0 auto;
}

.search-wrapper :deep(.app-input) {
    width: 600px;
}

.search-wrapper :deep(.app-input__wrapper) {
    border-radius: 50px;
    padding: 6px 6px 6px 0;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: all var(--transition-base);
    width: 100%;
}

.search-wrapper :deep(.app-input__wrapper:hover) {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.25);
}

.search-wrapper :deep(.app-input__wrapper--focused) {
    border-color: var(--accent-primary);
    background: rgba(255, 255, 255, 0.12);
}

.search-wrapper :deep(.app-input__prefix) {
    padding-left: 20px;
    color: var(--accent-primary);
}

.search-wrapper :deep(.app-input__field) {
    font-size: 16px;
    color: var(--text-primary);
}

.search-wrapper :deep(.app-input__field::placeholder) {
    color: var(--text-secondary);
}

.search-wrapper :deep(.app-button) {
    border-radius: 40px;
    padding: 10px 24px;
    height: auto;
    background: rgba(255, 255, 255, 0.15);
    border: 1px solid rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: rgba(255, 255, 255, 0.9);
}

.search-wrapper :deep(.app-button:hover) {
    background: rgba(255, 255, 255, 0.25);
}

.similar-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
}

@media (max-width: 1400px) {
    .similar-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (max-width: 1024px) {
    .similar-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
    }
}

@media (max-width: 640px) {
    .similar-grid {
        grid-template-columns: 1fr;
    }
}

.similar-card {
    position: relative;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--bg-secondary);
    box-shadow: var(--shadow-sm);
    transition: all var(--transition-medium);
    cursor: pointer;
    animation: fadeInUp 0.5s ease forwards;
    opacity: 0;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.similar-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
}

.similar-image-wrapper {
    position: relative;
    width: 100%;
    padding-bottom: 75%;
    overflow: hidden;
}

.similar-image-wrapper img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: all var(--transition-slow), filter var(--transition-medium);
}

.similar-card:hover .similar-image-wrapper img {
    filter: blur(8px);
    transform: scale(1.15);
}

.similar-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: var(--card-overlay);
    opacity: 0;
    transition: opacity var(--transition-medium);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    pointer-events: none;
}

.similar-card:hover .similar-overlay {
    opacity: 1;
}

.hover-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
    pointer-events: auto;
}

.tags-section {
    width: 100%;
    display: flex;
    justify-content: center;
}

.tags-wrapper {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
}

.tag {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.9);
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.18);
    padding: 5px 12px;
    border-radius: 6px;
    transition: all var(--transition-fast);
    letter-spacing: 0.3px;
}

.category-section {
    display: flex;
    align-items: center;
    justify-content: center;
}

.category-text {
    font-family: var(--font-body);
    font-size: 12px;
    color: rgba(255, 255, 255, 0.65);
    font-weight: 400;
    letter-spacing: 0.5px;
    text-transform: uppercase;
}

.view-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 28px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    color: white;
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-fast);
    letter-spacing: 0.5px;
}

.view-btn:hover {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(225, 112, 85, 0.35);
}

.action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
}

.action-buttons .view-btn {
    text-decoration: none;
}

.btn-arrow {
    font-size: 12px;
    transition: transform var(--transition-fast);
}

.view-btn:hover .btn-arrow {
    transform: translateX(3px);
}

.original-image {
    max-width: 512px;
    width: 100%;
    border-radius: var(--radius-lg);
    margin-left: 22px;
}

.original-section {
    margin-top: 16px;
    margin-bottom: 16px;
}

.original-section h3 {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 16px 22px;
}

.similar-section-title {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 24px 0 16px 0;
}

.loading-wrapper {
    display: flex;
    justify-content: center;
    padding: 40px;
}

.loading-text {
    font-family: var(--font-body);
    font-size: 16px;
    color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 640px) {
    .original-image {
        margin-left: 0;
        max-width: 100%;
    }
    
    .original-section h3 {
        margin-left: 0;
    }
}
</style>