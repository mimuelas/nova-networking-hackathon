export function Gate() {
  return (
    <section className="stack" style={{ paddingTop: "1.5rem" }}>
      <h1>Esta parte es solo para la sala</h1>
      <p>Aquí salen personas reales del hackathon. Escanea el QR que hay en pantalla para entrar.</p>
      {/* Plain GET form: works without JavaScript and ends in the same route the QR points to. */}
      <form action="/entrar" method="get" className="stack" style={{ marginTop: "1.6rem" }}>
        <label htmlFor="k">¿Tienes el código de la sala?</label>
        <input id="k" name="k" className="search" autoComplete="off" autoCapitalize="none" spellCheck={false} required />
        <button className="btn">Entrar</button>
      </form>
    </section>
  );
}
