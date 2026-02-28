import myAxios from "./myAxios";

function get(url, params = {}) {
    return myAxios.get(url, {
            params: params
        })
        .then(function (response) {
            // 处理成功情况
            return response;
        })
        .catch(function (error) {
            // 处理错误情况
            console.log(error);
        })
        .finally(function () {});
}

function post(url, data = {}) {
    return myAxios.post(url, data)
        .then(function (response) {
            return response;
        })
        .catch(function (error) {
            console.log(error);
        });
}

function uploadPicture(url, file = {},id,spaceId) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('id',id);
    formData.append('spaceId',spaceId)
    // 不要手动设置 Content-Type，让浏览器自动设置（包括 boundary）
    // axios 会自动识别 FormData 并设置正确的 headers
    return myAxios.post(url, formData)
        .then(function (response) {
            return response;
        })
        .catch(function (error) {
            console.log(error);
            return Promise.reject(error);
        });
}
function uploadAvatar(url, file = {},id) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('id',id);
    // 不要手动设置 Content-Type，让浏览器自动设置（包括 boundary）
    // axios 会自动识别 FormData 并设置正确的 headers
    return myAxios.post(url, formData)
        .then(function (response) {
            return response;
        })
        .catch(function (error) {
            console.log(error);
            return Promise.reject(error);
        });
}
function put(url, data = {}) {
    return myAxios.put(url, data)
        .then(function (response) {
            return response;
        })
        .catch(function (error) {
            console.log(error);
        });
}

function deleteRequest(url, params = {}) {
    return myAxios.delete(url, {
            params: params
        })
        .then(function (response) {
            // 处理成功情况
            return response;
        })
        .catch(function (error) {
            // 处理错误情况
            console.log(error);
        })
        .finally(function () {});
}
export default {
    get,
    post,
    deleteRequest,
    put,
    uploadPicture,
    uploadAvatar,
}