import { getGeneralAccessToken, getImageRecognizeTag } from "./utils/baidu";
import React, { useEffect, useState } from "react";
import "./App.css"


function App() {
  // 标签状态
  const [tags, setTags] = useState<string[]>([]);
  // 识别加载状态
  const [loading, setLoading] = useState<boolean>(false);
  // 错误状态
  const [error, setError] = useState<string>("");
  // 图片预览地址
  const [previewSrc, setPreviewSrc] = useState<string>("");
  // 兜底清理：组件卸载的时候释放blob内存,防止用户直接离开页面资源无法释放
  useEffect(() => {
    return () => {
      // 先释放内存，避免旧的预览链接
      if (previewSrc) {
        URL.revokeObjectURL(previewSrc);
      }
    }
  }, [previewSrc])
  // 文件选择处理函数
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 1.获取文件对象
    const file = e.target.files?.[0];
    if (!file) return;
    // 切换图片前，先释放上一张图片的blob内存
    if (previewSrc) {
      URL.revokeObjectURL(previewSrc);
    }
    // 图片预览
    // 根据file生成临时预览blob地址
    const newPreviewUrl = URL.createObjectURL(file)
    // 更新state，页面就可以拿到这个地址展示图片
    setPreviewSrc(newPreviewUrl)
    // 设置加载状态
    setLoading(true);
    // 清除上一轮的错误提示
    setError("");
    // 清空标签状态，避免上次识别结果还在
    setTags([]);

    // 2.读取文件内容，转成base64
    // FileReader API：浏览器提供的文件读取工具，支持读取本地文件内容，读取文件是异步操作，不是一瞬间读完，是要等待的
    const reader = new FileReader();
    // 读取完成后触发的回调函数
    // 先写回调，避免读取完成后，回调函数还没写好，无法给回调函数传参
    reader.onload = async () => {
      // 读取完成，拿到带前缀的完整base64字符串
      // `reader.result`：读取完成后，拿到的文件内容，类型是 `string | ArrayBuffer | null`，`readAsDataURL(file)` → 成功时：字符串
      const base64Full = reader.result as string;
      // 去掉前缀，拿到纯base64编码
      // `.split(",")`：以逗号 `,` 作为分割标记，把一整条字符串切成一个数组
      const base64Pure = base64Full.split(",")[1];

      try {
        // 如果没有纯base64编码，直接抛出错误
        if (!base64Pure) {
          throw new Error("图片解析失败，无法获取base64内容");
        };
        // 3.调用百度通用物体识别接口，获取标签
        const token = await getGeneralAccessToken();
        const tagList = await getImageRecognizeTag(base64Pure, token);
        // 4.更新状态，渲染标签
        setTags(tagList);
      } catch (err) {
        console.error("识别出错", err);
        // 更新错误状态，用户可见
        setError("识别出错，请稍后再试");
      } finally {
        // 5.关闭加载状态
        setLoading(false);
      }
    }
    // 读取文件内容
    reader.readAsDataURL(file);
  }


  return (
    <div className="container">
      <h3>开题Demo： 百度图像识别测试</h3>
      <div className="upload-area">
        {/* 文件选择 `accept="image/*"`：限制只能选图片，过滤文档、压缩包*/}
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </div>
      {/* 图片预览区域，previewSrc不为空的时候才渲染图片 */}
      {previewSrc && <div className="preview-wrap">
        <img src={previewSrc} alt="预览图" className="preview-img" />
      </div>}
      {loading && <p className="loading-text">识别中...</p>}
      {error && <p className="error-text">{error}</p>}
      {/* 标签展示 */}
      <div>
        <p>识别标签：</p>
        <div className="tag-wrap">
          {tags.length ? (
            tags.map((item, index) => (<span className="tag-item" key={index}>{item}</span>
            ))
          )
            : (<span>暂无标签</span>)}
        </div>
      </div>
    </div>
  )
}

export default App;