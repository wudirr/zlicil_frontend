import myAxios from "./myAxios";
function get(url, params = {}){
    return myAxios.get(url, {params : params})
    .then(function (response) {
        // 处理成功情况
        console.log(response);
        return response;
    })
    .catch(function (error) {
        // 处理错误情况
        console.log(error);
    })
    .finally(function () {
    });
}
function post(url, data = {}){
    return myAxios.post(url, data)
    .then(function (response) {
        console.log(response);
        return response;
    })
    .catch(function (error) {
        console.log(error);
    });
}
function put(url, data = {}){
    return myAxios.put(url, data)
    .then(function (response) {
        console.log(response);
        return response;
    })
    .catch(function (error) {
        console.log(error);
    });
}
function deleteRequest(url, params = {}){
    return myAxios.delete(url, {params : params})
    .then(function (response) {
        // 处理成功情况
        console.log(response);
        return response;
    })
    .catch(function (error) {
        // 处理错误情况
        console.log(error);
    })
    .finally(function () {
    });
}
export default {
    get,
    post,
    deleteRequest,
    put
}