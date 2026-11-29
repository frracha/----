/**
 * 功能：获取百度通用物体识别access_token
 * 原理：百度OAuth2客户端模式，用AK、SK换取短期access_token，后续业务接口拿token当参数调用
 * 基础知识：百度不允许前端浏览器直接携带AK/SK调用业务接口，第一步必须先拿token，token有效期约30天
 */

export async function getGeneralAccessToken() {
    const ak = import.meta.env.VITE_GENERAL_AK;
    const sk = import.meta.env.VITE_GENERAL_SK;
    const prefix = import.meta.env.VITE_BAIDU_PREFIX

    // URLSeatchParams: 把参数拼接成表单格式，POST提交表单要用
    // 把 `URLSearchParams` 实例直接传给 `fetch` 的 `body`：fetch 自动识别它以及自动加上请求头 `Content-Type: application/x-www-form-urlencoded`
    const params = new URLSearchParams({
        grant_type: "client_credentials",
        client_id: ak,
        client_secret: sk
    });

    // 前端请求我们自定义代理前缀，代理帮我们转发给百度服务器
    const res = await fetch(`${prefix}/oauth/2.0/token`, {
        method: "POST",
        body: params
    });
    const jsonData = await res.json();
    return jsonData.access_token;
}

/* 
功能： 传入图片base64字符串，调用通用物体识别接口，返回标签数组
@param imgBase64 图片base64编码，去掉前面 data:image/xxx;base64, 前缀！百度接口只接受后面编码部分
*/

export async function getImageRecognizeTag(imgBase64: string, token: string) {
    const prefix = import.meta.env.VITE_BAIDU_PREFIX;
    const url = `${prefix}/rest/2.0/image-classify/v2/advanced_general?access_token=${token}`;
    const formData = new FormData();
    formData.append("image", imgBase64)

    const resp = await fetch(url, {
        method: "POST",
        body: formData
    });
    const data = await resp.json();
    return data.result ? data.result.map((item: { keyword: string }) => item.keyword) : [];
}