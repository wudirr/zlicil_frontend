<template>
    <div id="getSimilarPicturePage">
        <div class="title-section">
            <h1 class="title">以图搜图</h1>
            <p class="subtitle">该功能还待优化,出现某些图片搜索不到属于正常情况</p>
        </div>
        
        <div class="original-section" v-if="picture.url">
            <h3>原图:</h3>
            <img :src="picture.url" class="original-image" alt="原图" />
        </div>
        
        <h3 class="similar-section-title" v-if="similarPictureList.length > 0">相似图片:</h3>
        
        <div v-if="loading" class="loading-wrapper">
            <span class="loading-text">加载中...</span>
        </div>
        
        <div v-else-if="similarPictureList.length > 0" class="similar-grid">
            <div 
                v-for="(item, index) in similarPictureList" 
                :key="item.id"
                class="similar-card"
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
                                    <span class="btn-arrow">&rarr;</span>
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
        
        <div v-else-if="!loading && picture.url" class="empty-wrapper">
            <span class="empty-text">暂无相似图片</span>
        </div>
    </div>
</template>

<script setup>
import { downloadImage } from '@/common/downloadUtil';
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const pictureId = ref(route.query.id);
const picture = ref({});
const similarPictureList = ref([]);
const loading = ref(true);

onMounted(async () => {
    loading.value = true;
    const res = await request.get('/api/picture/get/id', { id: pictureId.value });
    if (res?.code === 200) {
        picture.value = res.data;
    } else {
        message.error('获取原图失败');
    }
    
    const listRes = await request.get('/api/picture/get/similar', { id: pictureId.value });
    if (listRes?.code === 200) {
        similarPictureList.value = listRes?.data || [];
    } else {
        message.error(`获取相似图片失败:${listRes?.message}`);
    }
    loading.value = false;
});

const download = (url) => {
    downloadImage(url, '相似图片');
};
</script>

<style scoped>
#getSimilarPicturePage {
    max-width: 1600px;
    margin: 0 auto;
    padding: 24px;
}

.title-section {
    text-align: center;
    margin-bottom: 32px;
}

.title {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 8px 0;
}

.subtitle {
    font-family: var(--font-body);
    font-size: 14px;
    color: var(--text-tertiary);
    margin: 0;
}

.original-section {
    margin-bottom: 24px;
}

.original-section h3 {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 16px 0;
}

.original-image {
    max-width: 512px;
    width: 100%;
    border-radius: var(--radius-lg);
}

.similar-section-title {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 20px 0;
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
    transition: all var(--transition-slow);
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
    letter-spacing: 0.3px;
}

.action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
}

.view-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 20px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    color: white;
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-fast);
    text-decoration: none;
    letter-spacing: 0.5px;
}

.view-btn:hover {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(225, 112, 85, 0.35);
}

.btn-arrow {
    font-size: 12px;
    transition: transform var(--transition-fast);
}

.view-btn:hover .btn-arrow {
    transform: translateX(3px);
}

.loading-wrapper {
    display: flex;
    justify-content: center;
    padding: 40px;
}

.loading-text {
    font-family: var(--font-body);
    font-size: 16px;
    color: var(--text-tertiary);
}

.empty-wrapper {
    display: flex;
    justify-content: center;
    padding: 40px;
}

.empty-text {
    font-family: var(--font-body);
    font-size: 16px;
    color: var(--text-tertiary);
}

@media (max-width: 640px) {
    .original-image {
        max-width: 100%;
    }
}
</style>
