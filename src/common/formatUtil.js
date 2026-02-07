/**  
 * 格式化文件大小  
 * @param size  
 */  
export const formatSize = (size) => {  
    if (!size) return '未知'  
    if (size < 1024) return size + ' B'  
    if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB'
    if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(2) + ' MB'  
    return (size / (1024 * 1024 * 1024)).toFixed(2) + ' G'  
}
  