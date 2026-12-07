import { notFound } from "next/navigation";
import TopicPage from "../../../components/TopicPage";
import { HIRE_TOOLS, hireTool } from "../../../lib/hire-tools";
import { PROJECT_FROM, TRIAL_WEEK, usd } from "../../../lib/plans";
import { SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";

// "Hire a <tool> designer" (29 Nov 2026). Data in lib/hire-tools.js; prices only from lib/plans.js.
export const dynamicParams = false;
export function generateStaticParams() {
  return HIRE_TOOLS.map((t) => ({ tool: t.id }));
}
export async function generateMetadata({ params }) {
  const { tool: id } = await params;
  const t = hireTool(id);
  if (!t) return {};
  const title = `Hire a ${t.tool} Designer: Scope and Cost`;
  const description = `Hire a ${t.tool} designer to redesign your ${t.tool} app without a rebuild. What changes, what it costs and the rules file that stays behind.`;
  const url = `/hire/${id}/`;
  return { title, description, alternates: { canonical: url }, ...share({ title: `${title} | Sam Vllaco`, description, url }) };
}

export default async function HirePage({ params }) {
  const { tool: id } = await params;
  const t = hireTool(id);
  if (!t) notFound();
  const url = `/hire/${id}/`;
  const faq = [
    { q: `What does a ${t.tool} designer do?`, a: `Redesigns the app you built with ${t.tool} so it looks chosen: one system for spacing, type and color, complete states and clearer words. Then writes the rules into the place ${t.tool} reads them, so new screens match.` },
    { q: `How much does it cost to hire a ${t.tool} designer?`, a: `With me, projects start at **${usd(PROJECT_FROM)}** at one fixed price, agreed in writing before work starts. A trial week on one flow is ${usd(TRIAL_WEEK)}, and a recorded review of your app is $49 or $99.` },
    { q: `Do I have to rebuild my ${t.tool} app?`, a: "No. The structure, routes and data stay. What changes is spacing, type, color, states and copy." },
    { q: "Can I fix it myself first?", a: `Yes, and you should try. [${t.article[1]}](${t.article[0]}) has the prompts, and the free [AI slop checker](/ai-slop-checker/) shows what still reads as generated.` },
  ];
  const schema = { "@context": "https://schema.org", "@type": "Service", name: `${t.tool} app design`, description: t.lede, serviceType: "UI/UX design", provider: { "@id": PERSON_ID }, url: `${SITE.url}${url}` };
  return (
    <TopicPage
      crumbs={[{ name: "AI-built app design fix", href: "/services/ai-app-design-fix/" }, { name: `${t.tool} designer`, href: url }]}
      a={`Hire a ${t.tool} designer`} b="without a rebuild" lede={t.lede} schema={schema}
      example={<p className="fa-small">The handoff includes rules for {t.tool}. <a href={t.article[0]}>See the rules in my {t.tool} guide</a>.</p>}
      primary={{ href: "/book/", label: "Discuss a redesign", call: true }} secondary={{ href: "/fix-ai-slop-ui/#options", label: "Compare paid reviews" }}
      points={{ a: `What changes in a ${t.tool} app`, b: "and what stays", items: t.points }}
      steps={{ a: "Three ways", b: "to start", items: [
        { t: "Fix it yourself", d: `Use the prompts in my ${t.tool} guide and check the result with the free AI slop checker.` },
        { t: "Get a recorded review", d: "For $49 or $99 I go through your app on a Loom and send the steps in order. You apply them." },
        { t: "Have it redesigned", d: `Every main screen redesigned in Figma, the states included, and a rules file for ${t.tool}. From ${usd(PROJECT_FROM)}, or a ${usd(TRIAL_WEEK)} trial week.` },
      ] }}
      faq={faq} faqB={`about hiring a ${t.tool} designer`}
      end={{ a: "Send me", b: "your app", p: "I look at it myself and reply with a Loom of what I would change first.", links: [t.article, ["/services/ai-app-design-fix/", "AI-built app design fix"], ["/writing/hire-lovable-designer/", "Hire a Lovable designer"], ["/writing/how-to-fix-ai-built-app-design/", "How to fix the design of an AI-built app"]], cta: { href: "/free-audit/", label: "Get a free UX audit" } }}
      more={{ label: "Designers for other tools", items: [["/writing/hire-lovable-designer/", "Lovable designer"], ...HIRE_TOOLS.filter((o) => o.id !== id).map((o) => [`/hire/${o.id}/`, `${o.tool} designer`])] }}
    />
  );
}
