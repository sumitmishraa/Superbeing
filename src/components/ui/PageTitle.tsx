/** Page header (v5.1): left-aligned h1 on the content width, with an optional line under it. */
export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="page-title">{title}</h1>
      {children && <div className="mt-3 text-[1rem] text-graphite">{children}</div>}
    </div>
  );
}
