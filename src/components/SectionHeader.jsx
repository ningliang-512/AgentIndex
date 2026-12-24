import { ArrowUpRight } from 'lucide-react';

export default function SectionHeader({ index, eyebrow, title, description, action, onAction, aside }) {
  return (
    <div className="section-heading">
      <div className="section-heading-main">
        <div className="section-kicker"><span>{index}</span>{eyebrow}</div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {aside || (action && (
        <button className="text-button" type="button" onClick={onAction}>
          {action}<ArrowUpRight size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
