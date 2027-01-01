export default function Stage({ id, title, note, action, children }: { id: string; title: string; note: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-40 sm:scroll-mt-28 py-16">
      <header className="mb-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-2 text-sm text-zinc-400">{note}</p>
        {action}
      </header>
      {children}
    </section>
  );
}
