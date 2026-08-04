import Link from "next/link";
import { InvaroLogo } from "@/components/logo";
import { KeysNav } from "@/components/keys-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { CopyButton } from "@/components/copy-button";
import { EmailCapture } from "@/components/email-capture";
import { ConnectTabs } from "@/components/connect-tabs";
import { GitHubMark, McpMark, NpmMark } from "@/components/brand-icons";

const MCP_URL = "https://opentax.invaro.ai/mcp";

const useCases = [
  {
    tag: "tax & accounting firms",
    title: "Review every return with a second engine",
    body: "Connect OpenCanTax to Claude and drop in the client file: the facts compile deterministically, the full T1 line set recomputes to the cent, and every line your software disagrees with gets flagged — with the provision attached.",
    prompt:
      "Here's the Tremblay file and the draft T1 from our software. Recompute every line and flag anything that doesn't match — citation for each flag.",
  },
  {
    tag: "self-employed clients",
    title: "The CPP and EI a T1 actually owes",
    body: "Schedule 8 is encoded, not estimated: base contributions, the first and second additional contributions, and the shared ceiling where a client has both employment and self-employment income in the same year.",
    prompt:
      "Client has $48k of T4 employment income and $60k of self-employment. Compute the Schedule 8 contributions with the shared ceiling, and the deduction and credit split.",
  },
  {
    tag: "cross-province advice",
    title: "Twelve jurisdictions, one call",
    body: "Ontario has a surtax and a health premium; BC's tax reduction phases out at $40,807; Manitoba income-tests its basic personal amount; Alberta rebuilt its bottom bracket for 2025. The engine holds all twelve and dispatches on where the client lived at 31 December.",
    prompt:
      "Same $140k income — compare the total tax in Ontario, Alberta and Nova Scotia, and show me which provincial credits drive the difference.",
  },
  {
    tag: "financial planners",
    title: "Find the cliffs before your client does",
    body: "The solver sweeps any input across a range and reports every cliff and kink on the way: the OAS recovery tax at $93,454, the Canada Workers Benefit taper, the age amount phase-out, the point where tuition stops being usable this year.",
    prompt:
      "Sweep RRIF withdrawals from $0 to $80k for this 71-year-old. Chart the true marginal rate including the OAS clawback, and find the sweet spot.",
  },
  {
    tag: "families and benefits",
    title: "The benefits a return actually drives",
    body: "The Canada Child Benefit and disability benefit, the GST/HST credit and the Canada Workers Benefit all fall out of the same facts — measured on adjusted income, so amounts that raise tax without reducing a benefit are handled the way the Act says.",
    prompt:
      "Two kids under six, $78k family income, Ontario. What does the CCB and GST credit come to, and what would another $10k of income cost them?",
  },
  {
    tag: "review & audit trail",
    title: "Numbers you can staple to the workpapers",
    body: "Every computation ships a Merkle-rooted proof — facts, rules, arithmetic, citations — verifiable offline months later, byte for byte. And outside the corpus the engine refuses loudly instead of guessing: the failure mode that matters in this profession.",
    prompt:
      "Recompute the child care deduction for the review file and attach the proof artifact — I want every step re-derivable at audit time.",
  },
];

function Arrow() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={10} height={10} viewBox="0 0 12 12" fill="none">
      <path
        fill="currentColor"
        d="M8.783 6.667H.667V5.333h8.116L5.05 1.6 6 .667 11.333 6 6 11.333l-.95-.933 3.733-3.733Z"
      />
    </svg>
  );
}

const features = [
  {
    k: "01",
    title: "Cited, verbatim",
    body: "Every rule carries its authority: the Income Tax Act provision or CRA form, its effective window, and a verbatim excerpt of the text it came from. No number enters the engine on model recall.",
  },
  {
    k: "02",
    title: "Provable",
    body: "Every computation returns a Merkle-rooted proof: the facts, the rules, the arithmetic. Re-verify any answer offline, byte for byte.",
  },
  {
    k: "03",
    title: "Asks rather than assumes",
    body: "Where a rule turns on a condition the return cannot see — an eligible spouse, an infirm dependant, weeks at a boarding school — the engine asks for the fact instead of guessing a default that quietly changes the answer.",
  },
  {
    k: "04",
    title: "Refuses loudly",
    body: "Anything outside the corpus refuses with a named reason and a link to what would close it. A wrong answer that looks right is the one failure mode we do not ship.",
  },
  {
    k: "05",
    title: "Federal + every province",
    body: "The complete T1 from total income to refund or balance owing, and Form 428 for all twelve provinces and territories that levy through it — every line under the same citation discipline. Quebec files a TP-1 with Revenu Québec, so the engine refuses there rather than reporting a number it cannot support.",
  },
];

export default function Page() {
  return (
    <main className="min-h-screen">
      {/* header */}
      <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-sm border-b border-border">
        <div className="container relative flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <Link href="/" aria-label="OpenCanTax home" className="flex items-center gap-2.5">
              <InvaroLogo size={15} />
              <span className="font-mono text-[15px] tracking-tight leading-none">opencantax</span>
            </Link>
            <span className="hidden sm:block w-px h-3.5 bg-border mx-0.5" />
            <Link
              href="https://invaro.ai"
              className="hidden sm:block font-mono text-[10px] text-muted-foreground leading-none hover:text-foreground transition-colors whitespace-nowrap"
            >
              by Invaro
            </Link>
          </div>
          <KeysNav />
          <div className="flex items-center gap-3">
            <div className="border border-border rounded-full scale-90">
              <ThemeToggle />
            </div>
            <Link
              href="https://github.com/Invaro/opentax-engine"
              className="hidden sm:flex border border-border h-8 px-3.5 font-mono text-xs items-center gap-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground whitespace-nowrap"
            >
              <GitHubMark size={12} />
              github
            </Link>
            <Link
              href="#install"
              className="h-8 px-3.5 font-mono text-xs font-medium bg-foreground text-background hover:opacity-90 flex items-center whitespace-nowrap"
            >
              Install
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="container mt-[60px] lg:mt-[120px] relative">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full border border-border flex space-x-2 items-center px-4 py-2 text-sm font-medium mb-8">
            <span className="font-mono text-[10px] md:text-xs whitespace-nowrap">
              The deterministic Canadian tax engine for AI agents
            </span>
            <Arrow />
          </div>

          <h1 className="text-[44px] md:text-[96px] font-serif font-normal leading-[1.05] mb-6">
            Turn any AI into a
            <br />
            <span className="italic">precise Canadian tax preparer</span>
          </h1>

          <p className="text-sm md:text-lg text-muted-foreground max-w-[640px] mb-10">
            Language models are probabilistic. Tax law is not. OpenCanTax is a deterministic
            computation engine for the Canadian T1: the same facts produce the same return, every
            time, with every line traced to the provision that produced it. It covers{" "}
            <span className="text-foreground font-semibold">
              the federal return and all twelve provincial and territorial Form 428 jurisdictions
            </span>
            , and{" "}
            <span className="text-foreground font-semibold">
              agrees with an independent calculator at 96 checkpoints
            </span>{" "}
            across them.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto px-6 sm:px-0">
            <Link
              href="https://github.com/Invaro/opentax-engine"
              className="border border-border h-11 px-6 text-sm font-medium hover:bg-accent hover:text-accent-foreground flex items-center justify-center whitespace-nowrap"
            >
              Read the source
            </Link>
            <Link
              href="#install"
              className="h-11 px-6 text-sm font-medium bg-foreground text-background hover:opacity-90 flex items-center justify-center whitespace-nowrap"
            >
              Install in 30 seconds
            </Link>
          </div>
        </div>
      </section>

      {/* the three claims */}
      <section className="container mt-16 md:mt-24">
        <div className="max-w-[780px] mx-auto grid md:grid-cols-3 border-t border-l border-border">
          {[
            {
              t: "Deterministic",
              d: "Same facts, same return, every single time. Rules and exact arithmetic, not sampling. Nothing an LLM can drift on.",
            },
            {
              t: "Open source",
              d: "AGPL-3.0, every rule and every test in public. Each rule carries its provision and a verbatim excerpt of the text it came from.",
            },
            {
              t: "Independently checked",
              d: "96 checkpoints agree with a separate Canadian calculator across the federal return and all twelve Form 428 jurisdictions.",
            },
          ].map((c) => (
            <div key={c.t} className="border-b border-r border-border p-6 md:p-7 text-center md:text-left">
              <div className="font-serif text-xl md:text-2xl mb-2">{c.t}</div>
              <p className="font-mono text-[10px] md:text-[11px] text-muted-foreground leading-relaxed">
                {c.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Coverage — what the engine actually does, in place of the US benchmark
          section that stood here. No Canadian equivalent of TaxCalcBench has
          been run, so nothing is claimed about relative performance. */}
      <section id="coverage" className="container mt-24 md:mt-32 scroll-mt-20">
        <div className="flex flex-col items-center text-center mb-12">
          <h2 className="text-[32px] md:text-[56px] font-serif leading-tight mb-4">
            The whole return, <span className="italic">every jurisdiction</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-[640px]">
            The federal T1 from total income to refund or balance owing, and Form 428 for all
            twelve provinces and territories that levy through it. Quebec files a TP-1 with Revenu
            Québec, so the engine refuses there rather than reporting a number it cannot support.
          </p>
        </div>
        <div className="max-w-[780px] mx-auto grid grid-cols-2 md:grid-cols-4 border-t border-l border-border">
          {[
            ["12", "Form 428 jurisdictions"],
            ["96", "independent checkpoints"],
            ["182", "cited rules"],
            ["2", "documented refusals"],
          ].map(([n, label]) => (
            <div key={label} className="border-b border-r border-border p-6 text-center">
              <div className="font-serif text-3xl md:text-4xl mb-1">{n}</div>
              <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="container mt-24 md:mt-32 scroll-mt-20">
        <div className="grid md:grid-cols-3 border-t border-l border-border">
          {features.map((f) => (
            <div
              key={f.k}
              className={`border-b border-r border-border p-6 md:p-8 ${f.k === "05" ? "md:col-span-2" : ""}`}
            >
              <div className="font-mono text-[10px] text-muted-foreground mb-4">{f.k}</div>
              <h3 className="text-lg font-medium mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* use cases */}
      <section id="usecases" className="container mt-24 md:mt-32 scroll-mt-20">
        <div className="flex flex-col items-center text-center mb-10">
          <h2 className="text-[32px] md:text-[56px] font-serif leading-tight mb-4">
            What your agent <span className="italic">does with it</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-[620px]">
            OpenCanTax is the computation layer under whatever AI you already use — Claude, ChatGPT,
            Cursor, or your own agent. The model does the reading and the writing; the engine does
            the math. In practice:
          </p>
        </div>

        <div className="grid md:grid-cols-2 border-t border-l border-border">
          {useCases.map((u) => (
            <div key={u.title} className="border-b border-r border-border p-6 md:p-8 flex flex-col">
              <div className="font-mono text-[10px] text-muted-foreground mb-4">{u.tag}</div>
              <h3 className="text-lg font-medium mb-2">{u.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{u.body}</p>
              <div className="mt-auto">
                <div className="font-mono text-[9px] text-muted-foreground mb-1.5">
                  → to your agent, verbatim
                </div>
                <blockquote className="bg-accent px-4 py-3 font-mono text-[11px] leading-relaxed">
                  &ldquo;{u.prompt}&rdquo;
                </blockquote>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] text-muted-foreground max-w-[720px] mx-auto">
          research is built in too: <code>search_tax_rules</code> finds the encoded law by keyword,{" "}
          <code>lookup_tax_parameter</code> returns the dollar amounts with citations, and{" "}
          <code>verify_fact</code> answers verified / refuted — zero hits means &ldquo;outside the
          corpus&rdquo;, never a guess · same engine as a CLI (<code>opencantax check --expect</code>{" "}
          for CI) and a TypeScript library that runs entirely in a browser tab
        </p>
      </section>

      {/* install */}
      <section id="install" className="container mt-24 md:mt-32 scroll-mt-12">
        <div className="flex flex-col items-center text-center mb-10">
          <h2 className="text-[32px] md:text-[56px] font-serif leading-tight mb-4">
            One URL. <span className="italic">Any agent.</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-[560px]">
            Hosted, stateless, free to try. Paste the connector into anything that speaks MCP.
          </p>
        </div>

        <div className="max-w-[780px] mx-auto">
          {/* the URL */}
          <div className="border border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
                <McpMark size={12} />
                hosted connector · streamable http
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">stateless</span>
            </div>
            <div className="p-5 md:p-6 flex items-center justify-center gap-3">
              <code className="font-mono text-sm md:text-lg break-all">{MCP_URL}</code>
              <CopyButton text={MCP_URL} />
            </div>
          </div>

          {/* per-client connect steps */}
          <ConnectTabs />

          {/* npm + registry row */}
          <div className="grid md:grid-cols-2 border-l border-border">
            <div className="border-b border-r border-border p-5 md:p-6 min-w-0">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-muted-foreground">
                  <NpmMark size={16} />
                </span>
                <span className="text-sm font-medium">Run it locally</span>
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mb-3">
                one self-contained package: MCP server, CLI, and HTTP host in a single binary
              </div>
              <div className="flex items-stretch gap-1.5 mb-1.5 min-w-0">
                <code className="flex-1 min-w-0 block font-mono text-[10px] md:text-[11px] bg-accent px-3 py-2 overflow-x-auto whitespace-nowrap">
                  claude mcp add opencantax -- npx -y @opencantax/opentax
                </code>
                <CopyButton text="claude mcp add opencantax -- npx -y @opencantax/opentax" className="shrink-0" />
              </div>
              <div className="flex items-stretch gap-1.5 min-w-0">
                <code className="flex-1 min-w-0 block font-mono text-[10px] md:text-[11px] bg-accent px-3 py-2 overflow-x-auto whitespace-nowrap">
                  npx -y @opencantax/opentax eval --province ON --employment 85000
                </code>
                <CopyButton text="npx -y @opencantax/opentax eval --province ON --employment 85000" className="shrink-0" />
              </div>
            </div>
            <div className="border-b border-r border-border p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-muted-foreground">
                  <GitHubMark size={16} />
                </span>
                <span className="text-sm font-medium">Open source, listed</span>
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mb-3">
                AGPL-3.0 + commercial · on the official MCP registry as io.github.Invaro/opentax
              </div>
              <div className="flex flex-col gap-1.5">
                <Link
                  href="https://github.com/Invaro/opentax-engine"
                  className="font-mono text-[11px] underline underline-offset-2 text-muted-foreground hover:text-foreground"
                >
                  github.com/Invaro/opentax-engine
                </Link>
                <Link
                  href="https://www.npmjs.com/package/@opencantax/opentax"
                  className="font-mono text-[11px] underline underline-offset-2 text-muted-foreground hover:text-foreground"
                >
                  npmjs.com/package/@opencantax/opentax
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* closing */}
      <section id="connect" className="container mt-24 md:mt-32 mb-24 scroll-mt-20">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-[32px] md:text-[64px] font-serif leading-tight mb-6">
            Give your model <span className="italic">the engine</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-[560px] mb-8">
            One MCP server. Grouped facts in, the full scored line set out: cited, rounded the way
            the forms round, and provable.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto px-6 sm:px-0">
            <Link
              href="#install"
              className="h-11 px-6 text-sm font-medium bg-foreground text-background hover:opacity-90 flex items-center justify-center whitespace-nowrap"
            >
              Add the connector
            </Link>
            <Link
              href="https://cal.com/invaro/15min"
              className="border border-border h-11 px-6 text-sm font-medium hover:bg-accent hover:text-accent-foreground flex items-center justify-center whitespace-nowrap"
            >
              Talk to us
            </Link>
          </div>
          <div className="mt-10 flex flex-col items-center gap-2">
            <p className="font-mono text-[10px] text-muted-foreground">
              or get new features and other things worth knowing in your inbox · double opt-in ·{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
                privacy
              </Link>
            </p>
            <EmailCapture />
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="container flex flex-col md:flex-row md:items-center justify-between gap-3 py-6 font-mono text-[10px] text-muted-foreground">
          <span className="flex items-center space-x-2">
            <InvaroLogo size={14} />
            <span>© {new Date().getFullYear()} Invaro Inc.</span>
          </span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="https://github.com/Invaro/opentax-engine" className="hover:text-foreground">github</Link>
            <Link href="https://www.npmjs.com/package/@opencantax/opentax" className="hover:text-foreground">npm</Link>
            <Link href="https://registry.modelcontextprotocol.io/v0.1/servers?search=opentax" className="hover:text-foreground">mcp registry</Link>
            <Link href="https://cal.com/invaro/15min" className="hover:text-foreground">talk to us</Link>
            <Link href="/privacy" className="hover:text-foreground">privacy</Link>
            <Link href="https://invaro.ai" className="hover:text-foreground">invaro.ai</Link>
          </span>
        </div>
      </footer>
    </main>
  );
}
