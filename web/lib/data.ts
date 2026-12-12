import fs from "node:fs";
import path from "node:path";
import type { NetworkCard, RoomCard } from "./types";

function read<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", file), "utf8")) as T;
}

let roomCache: RoomCard[] | null = null;
let networkCache: NetworkCard[] | null = null;

export function room(): RoomCard[] {
  return (roomCache ??= read<RoomCard[]>("room.json"));
}

export function network(): NetworkCard[] {
  return (networkCache ??= read<NetworkCard[]>("network.json"));
}

export function roomPerson(id: string): RoomCard | undefined {
  return room().find((p) => p.id === id);
}

export function networkPerson(id: string): NetworkCard | undefined {
  return network().find((p) => p.id === id);
}

/** Who could introduce `fromId` to `toId`, using only the relations in the dataset. */
export function introPath(fromId: string, toId: string): string | null {
  const from = networkPerson(fromId);
  const to = networkPerson(toId);
  if (!from || !to) return null;
  const direct = from.relations.find((r) => r.id === toId);
  if (direct) return `Ya os conocéis: ${direct.type.toLowerCase()} (${direct.context}).`;
  const theirs = new Map(to.relations.map((r) => [r.id, r]));
  const shared = from.relations
    .filter((r) => theirs.has(r.id))
    .sort((a, b) => Number(b.would_ask_for_help) - Number(a.would_ask_for_help));
  if (!shared.length) return null;
  const via = networkPerson(shared[0].id);
  if (!via) return null;
  return `Os puede presentar ${via.name} (${via.role}): contigo, ${shared[0].type.toLowerCase()}; con ${to.name}, ${theirs.get(shared[0].id)!.type.toLowerCase()}.`;
}
