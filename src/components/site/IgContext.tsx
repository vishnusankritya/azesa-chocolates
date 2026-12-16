import type { IG_REVIEWS } from "@/lib/site";

type Review = (typeof IG_REVIEWS)[number];

/** Contextual Instagram-review strip (used on category + PDP). */
export default function IgContext({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  return (
    <>
      {reviews.map((r, i) => (
        <div className="pdp-review" key={i}>
          <p className="ig-about">Logon ki zubani · {r.about}</p>
          <blockquote>“{r.quote}”</blockquote>
          <p>
            <b>{r.who === "Instagram customer review" ? "Instagram review" : r.who}</b>
            <a href={r.url} target="_blank" rel="noopener">
              Watch the story ↗
            </a>
          </p>
        </div>
      ))}
    </>
  );
}
