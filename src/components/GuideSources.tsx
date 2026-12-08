import { ArrowSquareOut } from "@/components/Icons";

export function GuideSources({ sources, reviewedAt }: {
  sources: { title: string; url: string }[];
  reviewedAt: string;
}) {
  return (
    <div className="guide-sources">
      <details>
        <summary><span>Sumber rujukan</span><span className="guide-reviewed-at">Diperiksa {reviewedAt}</span></summary>
        <ul>
          {sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                <span>{source.title}</span>
                <ArrowSquareOut size={14} className="icon" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
