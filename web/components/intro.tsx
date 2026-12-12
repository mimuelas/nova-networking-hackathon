import Link from "next/link";
import { Avatar } from "./avatar";

type Person = { id: string; name: string; headline?: string; avatar_url?: string | null };

/** One suggested introduction: the two people, joined, and why. */
export function Intro({ me, other, reason }: { me: Person; other: Person; reason: string }) {
  return (
    <article className="intro">
      <div className="pair">
        <Avatar name={me.name} url={me.avatar_url} />
        <span className="tie" />
        <Avatar name={other.name} url={other.avatar_url} />
      </div>
      <h3>
        <Link href={`/sala/${other.id}`}>{other.name}</Link>
      </h3>
      {other.headline ? <p className="small muted">{other.headline}</p> : null}
      <p className="reason-wrap">
        <span className="reason">{reason}</span>
      </p>
    </article>
  );
}
