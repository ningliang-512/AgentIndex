export default function Logo({ compact = false, onClick, href = '#overview' }) {
  const Tag = onClick ? 'button' : 'a';
  const tagProps = onClick ? { type: 'button', onClick } : { href };
  return (
    <Tag className="brand" {...tagProps} aria-label="AgentIndex 首页">
      <span className="brand-mark" aria-hidden="true"><i /><b /></span>
      {!compact && <><strong>AgentIndex</strong><span className="brand-cn">智能体观测站</span></>}
    </Tag>
  );
}
