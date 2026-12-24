import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function SubmitForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) return <div className="submit-success"><CheckCircle2 size={38} /><h3>已在本地生成收录草稿</h3><p>这是产品交互演示，内容没有被上传或进入真实审核队列。正式版本可在此接入审核 API。</p><button type="button" className="button button-dark" onClick={() => setSubmitted(false)}>再提交一条</button></div>;

  return (
    <form className="submit-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
      <p className="form-disclosure">提交模型、Skills、开源项目或中转站线索。当前为本地演示，不会上传任何内容。</p>
      <div className="form-row"><label>条目名称<input name="name" required placeholder="例如：OpenRouter" /></label><label>条目类型<select name="type" defaultValue="中转站"><option>中转站</option><option>大模型</option><option>Agent 产品</option><option>开源项目</option><option>Skill / 工具</option><option>新闻线索</option></select></label></div>
      <label>官方网站或仓库<input name="url" type="url" required placeholder="https://" /></label>
      <label>价格或资料来源<input name="source" type="url" placeholder="https://（建议填写官方定价或文档页）" /></label>
      <label>补充说明<textarea name="note" rows="4" placeholder="支持哪些协议、计费方式，或值得收录的原因…" /></label>
      <button className="button button-lime form-submit" type="submit">生成收录草稿<span>→</span></button>
    </form>
  );
}
