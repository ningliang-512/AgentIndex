import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function SubmitForm() {
  const [state, setState] = useState('idle'); // idle | sending | done | error

  if (state === 'done') return <div className="submit-success"><CheckCircle2 size={38} /><h3>已提交，感谢线索</h3><p>内容已进入站长审核队列，核验通过后会收录到对应板块。</p><button type="button" className="button button-dark" onClick={() => setState('idle')}>再提交一条</button></div>;

  const onSubmit = async (event) => {
    event.preventDefault();
    setState('sending');
    const data = new FormData(event.currentTarget);
    data.append('form-name', 'submit-entry');
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('done');
    } catch { setState('error'); }
  };

  return (
    <form className="submit-form" name="submit-entry" method="POST" data-netlify="true" onSubmit={onSubmit}>
      <input type="hidden" name="form-name" value="submit-entry" />
      <p className="form-disclosure">提交模型、Skills、开源项目或中转站线索，站长核验后收录。</p>
      <div className="form-row"><label>条目名称<input name="name" required placeholder="例如：OpenRouter" /></label><label>条目类型<select name="type" defaultValue="中转站"><option>中转站</option><option>大模型</option><option>Agent 产品</option><option>开源项目</option><option>Skill / 工具</option><option>新闻线索</option></select></label></div>
      <label>官方网站或仓库<input name="url" type="url" required placeholder="https://" /></label>
      <label>价格或资料来源<input name="source" type="url" placeholder="https://（建议填写官方定价或文档页）" /></label>
      <label>补充说明<textarea name="note" rows="4" placeholder="支持哪些协议、计费方式，或值得收录的原因…" /></label>
      {state === 'error' && <p className="form-disclosure" role="alert">提交失败，网络可能不通，请稍后再试。</p>}
      <button className="button button-lime form-submit" type="submit" disabled={state === 'sending'}>{state === 'sending' ? '提交中…' : '提交收录'}<span>→</span></button>
    </form>
  );
}
