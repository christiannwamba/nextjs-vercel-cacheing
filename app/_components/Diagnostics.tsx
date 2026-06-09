import type { CmsPayload } from "@/lib/cms";

type Props = {
  title: string;
  mode: string;
  /** Captured at render time on the server. */
  renderedAt: string;
  data: CmsPayload;
  expectedCache: string;
  notes?: string[];
  curl?: string[];
};

const cell: React.CSSProperties = {
  padding: "6px 10px",
  borderBottom: "1px solid var(--line)",
  verticalAlign: "top",
};

export function Diagnostics({
  title,
  mode,
  renderedAt,
  data,
  expectedCache,
  notes,
  curl,
}: Props) {
  return (
    <section className="card">
      <h1>{title}</h1>
      <p className="badge">{mode}</p>

      <table className="diag">
        <tbody>
          <tr>
            <td style={cell}>
              <strong>Page rendered at</strong>
            </td>
            <td style={cell}>
              <code>{renderedAt}</code>
            </td>
          </tr>
          <tr>
            <td style={cell}>
              <strong>CMS generated at</strong>
            </td>
            <td style={cell}>
              <code>{data.generatedAt}</code>
            </td>
          </tr>
          <tr>
            <td style={cell}>
              <strong>CMS value</strong>
            </td>
            <td style={cell}>
              <code>
                {data.value} (v{data.version})
              </code>
            </td>
          </tr>
          <tr>
            <td style={cell}>
              <strong>Expected cache</strong>
            </td>
            <td style={cell}>
              <code>{expectedCache}</code>
            </td>
          </tr>
        </tbody>
      </table>

      {notes && notes.length > 0 && (
        <>
          <h3>What to observe</h3>
          <ul>
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </>
      )}

      {curl && curl.length > 0 && (
        <>
          <h3>Verify with curl</h3>
          <pre>{curl.join("\n")}</pre>
        </>
      )}

      <p>
        <a href="/">← back to index</a>
      </p>
    </section>
  );
}
