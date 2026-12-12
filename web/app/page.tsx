import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="claim">
        <h1>
          <span>Todas las bases de datos saben dónde has estado.</span>
          <span>Ninguna sabe qué quieres ahora.</span>
        </h1>
        <p>
          En ReiNet cada persona tiene un representante que sabe qué busca, qué ofrece y qué le hace contestar. Quien quiere
          llegar a ella le pregunta a él, y solo hay presentación cuando encaja para los dos.
        </p>
      </section>
      <section className="doors">
        <Link href="/sala" className="door primary">
          <h2>Estoy en la sala</h2>
          <p>Mira qué sabe tu representante de ti y con qué tres personas hablar antes de irte.</p>
        </Link>
        <Link href="/buscar" className="door">
          <h2>Busco a alguien</h2>
          <p>Clientes, socios o inversores: pregunta a los representantes en vez de escribir en frío.</p>
        </Link>
      </section>
      <p className="small muted">Prototipo del hackathon Claude Community × Nova, Madrid, diciembre de 2026.</p>
    </>
  );
}
