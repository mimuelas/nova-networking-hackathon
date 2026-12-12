import { headers } from "next/headers";
import QRCode from "qrcode";
import { Gate } from "@/components/gate";
import { roomAllowed } from "@/lib/access";

export const dynamic = "force-dynamic";

// The page to put on the big screen. It carries the room key, so it needs the key to open.
export default async function Qr() {
  if (!(await roomAllowed())) return <Gate />;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const key = process.env.ROOM_KEY;
  const url = `${proto}://${host}/entrar${key ? `?k=${encodeURIComponent(key)}` : ""}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#15202b", light: "#ffffff" } });
  return (
    <>
      <section className="stack" style={{ paddingTop: "0.6rem" }}>
        <h1>Escanea y busca tu nombre</h1>
        <p className="muted">Tu representante te dice con qué tres personas de esta sala hablar antes de irte.</p>
      </section>
      <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
    </>
  );
}
