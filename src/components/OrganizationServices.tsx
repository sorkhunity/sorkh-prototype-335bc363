import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Building2, ExternalLink, Search, X } from "lucide-react";
import { ORGANIZATION_CATEGORIES, type OrganizationCategory } from "../data/organizations";

type Props = { business?: string; className?: string };
const general = ORGANIZATION_CATEGORIES.find((item) => item.id === "general")!;
function matchCategory(value: string): OrganizationCategory {
  const text = value.toLocaleLowerCase("fa").replace(/[يئ]/g, "ی").replace(/ك/g, "ک");
  let best = general;
  let score = 0;
  for (const category of ORGANIZATION_CATEGORIES) {
    const next = category.keywords.reduce((sum, keyword) => sum + (text.includes(keyword.toLocaleLowerCase("fa")) ? 1 : 0), 0);
    if (next > score) { best = category; score = next; }
  }
  return best;
}

export default function OrganizationServices({ business = "", className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState(() => matchCategory(business).id);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => { setCategoryId(matchCategory(business).id); setSelectedId(""); }, [business]);
  useEffect(() => {
    if (!open || !dialog.current) return;
    const prior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const node = dialog.current;
    node.showModal();
    document.body.style.overflow = "hidden";
    return () => { node.close(); document.body.style.overflow = overflow; prior?.focus(); };
  }, [open]);
  const category = ORGANIZATION_CATEGORIES.find((item) => item.id === categoryId) ?? general;
  const organizations = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("fa");
    return category.organizations.filter((item) => !needle || (item.name + " " + item.kind + " " + item.fit).toLocaleLowerCase("fa").includes(needle));
  }, [category, query]);
  const selected = category.organizations.find((item) => item.id === selectedId);

  return <>
    <button type="button" onClick={() => setOpen(true)} className={"inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-current/20 px-3 py-2 text-sm font-medium transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 " + className}>
      <Building2 className="size-4" aria-hidden="true" />خدمات سازمان‌ها
    </button>
    {open && createPortal(<dialog ref={dialog} aria-label="خدمات سازمان‌ها" onCancel={(event) => { event.preventDefault(); close(); }} className="organization-services-dialog fixed inset-0 m-auto flex h-[min(84dvh,780px)] w-[min(940px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-foreground/50" style={{ backgroundColor: "#ffffff", color: "#0F172A", "--background": "#ffffff", "--foreground": "#0F172A", "--card": "#ffffff", "--card-foreground": "#0F172A", "--muted-foreground": "#0F172A", "--primary": "#FF5722", "--primary-foreground": "#ffffff", "--border": "#F8FAFC", "--input": "#FF5722", "--secondary": "#F8FAFC" } as CSSProperties}>
      <style>{".organization-services-dialog :is(h1,h2,h3,h4,h5,h6,p,span,strong,label,li,a,button,input,select,div){color:var(--foreground)}.organization-services-dialog .text-muted-foreground{color:var(--muted-foreground)}.organization-services-dialog .text-primary{color:var(--primary)}.organization-services-dialog .text-primary-foreground{color:var(--primary-foreground)}"}</style>
      <div className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Building2 className="size-5" /></span>
        <div className="min-w-0 flex-1"><h2 className="text-lg font-bold">خدمات سازمان‌ها</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">سازمان مرتبط را پیدا کن و ببین کسب‌وکارت چه خدماتی می‌تواند به آن پیشنهاد دهد.</p></div>
        <button type="button" onClick={close} aria-label="بستن" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-secondary"><X className="size-5" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5" dir="rtl">
        {!selected ? <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-medium">کسب‌وکار شما
              <select value={category.id} onChange={(event) => { setCategoryId(event.target.value); setSelectedId(""); }} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground">
                {ORGANIZATION_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-xs font-medium">جست‌وجوی سازمان
              <span className="relative block"><Search className="absolute start-3 top-3.5 size-4 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام یا نوع سازمان…" className="h-11 w-full rounded-lg border border-input bg-background px-3 ps-10 text-sm text-foreground" /></span>
            </label>
          </div>
          <p className="my-4 text-xs text-muted-foreground">{(organizations.length ?? 0).toLocaleString("fa")} سازمان مرتبط</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {organizations.map((item) => <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className="flex min-h-36 flex-col rounded-xl border border-border bg-card p-4 text-start transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
              <span className="font-semibold leading-6">{item.name}</span><span className="mt-1 text-xs text-primary">{item.kind}</span><span className="mt-3 flex-1 text-xs leading-6 text-muted-foreground">{item.fit}</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">مشاهدهٔ خدمات <ArrowRight className="size-3.5" /></span>
            </button>)}
          </div>
          {organizations.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">سازمانی با این عبارت پیدا نشد؛ عبارت کوتاه‌تری بنویس.</p>}
        </> : <section>
          <button type="button" onClick={() => setSelectedId("")} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary"><ArrowRight className="size-4" />بازگشت به فهرست</button>
          <h3 className="text-xl font-bold">{selected.name}</h3><p className="mt-1 text-sm text-primary">{selected.kind}</p><p className="mt-3 text-sm leading-7 text-muted-foreground">{selected.fit}</p>
          <h4 className="mt-6 font-semibold">خدماتی که می‌توانی پیشنهاد بدهی</h4>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">{category.services.map((service) => <li key={service} className="rounded-xl border border-border bg-card p-4 text-sm leading-6">{service}</li>)}</ul>
          <div className="mt-6 flex flex-wrap items-center gap-3"><a href={selected.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"><ExternalLink className="size-4" />رفتن به سایت رسمی</a><span className="text-xs text-muted-foreground">برای همکاری، از راه‌های ارتباطی رسمی خود سازمان اقدام کن.</span></div>
        </section>}
        <p className="mt-6 border-t border-border pt-4 text-xs leading-6 text-muted-foreground">این فهرست پیشنهاد فرصت همکاری است و به معنی قرارداد، تأیید یا همکاری فعلی با سازمان‌ها نیست.</p>
      </div>
    </dialog>, document.body)}
  </>;
}
