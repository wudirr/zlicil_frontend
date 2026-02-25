export default class PictureEditWebSocket{
    //图片id(#代表私有)
    #pictureId;
    //webSocket
    #socket;
    //事件处理器,一个事件对应一个函数
    #handlers;

    constructor(pictureId = ''){
        this.#pictureId = pictureId;
        this.#socket = null;
        this.#handlers = {};
    }

    //定义一个初始化webSocket的方法

    connect(){
        //构建url
        const url = `ws://localhost:9091/api/ws/picture/edit?pictureId=${this.#pictureId}`
        //创建websocket对象
        this.#socket = new WebSocket(url);
        //设置接收二进制数据
        this.#socket.binaryType = 'blob';

        //设置监听事件

        //连接成功事件
        this.#socket.onopen = () => {
            console.log('连接已建立');
        }
        /**
         * 后端返回消息之后执行的回调函数,{response} -> 后端返回的响应对象
         */
        this.#socket.onmessage = (response) => {
            const message = JSON.parse(response.data);
            const type = message?.type;
            console.log('收到消息: ' + message);
            //触发事件
            this.triggerEvent(type,message);
        }
        /**
         * 关闭websocket执行的回调函数,{response} -> 后端返回的响应对象
         */
        this.#socket.onclose = (response) => {
            if(response?.data){
                const message = JSON.parse(response?.data);
                const type = message?.type;
                //触发事件
                this.triggerEvent(type,message);
            }
        }
        /**
         * 连接过程出现错误的回调函数,{response} -> 后端返回的响应对象
         */
        this.#socket.onerror = (response) => {
            const message = JSON.parse(response.data);
            const type = message?.type;
            //触发事件
            this.triggerEvent(type,message);
        }
    }
    /**
     * 发送消息的函数
     * @param {Object} message 
     */
    sendMessage(message = {}){
        if(this.#socket && message && this.#socket.readyState === WebSocket.OPEN){
            //发送消息
            this.#socket.send(JSON.stringify(message))
            console.log('消息已经发送');
        }else{
            console.log('消息发送失败')
        }
    }

    /**
     * 退出连接函数
     */
    disConnect(){
        if(this.#socket){
            this.#socket.close();
            console.log('连接已经手动关闭')
        }
    }
    /**
     * 绑定事件函数
     * @param {String} type 
     * @param {Function} handler 事件函数
     */
    on(type,handler){
        if(!this.#handlers[type]){
            this.#handlers[type] = [];
        }
        //增加一个函数
        this.#handlers[type].push(handler);
    }
    /**
     * 触发事件函数
     * @param {String} type 事件类型 
     * @param {Object} data 事件参数
     */
    triggerEvent(type,data){
        if(this.#handlers[type]){
            //遍历这个事件类型对应的函数,然后执行函数
            this.#handlers[type].forEach((handler) => handler(data));
        }
    }
}