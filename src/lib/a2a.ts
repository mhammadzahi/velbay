import { z } from 'astro:content';
import { projectDetail, projectSummary, notice } from './data';
import { aed, sqft } from './format';
import { absolute, getAreas, getProjects } from './pages';
import { search } from './search';

/**
 * A2A 1.0 over JSON-RPC: https://a2a-protocol.org/latest/specification/
 * Questions are matched to the site's own content by rules. There is no AI model, no task and no
 * conversation: every answer is a single Message, and nothing a client sends is stored or logged.
 */
export const a2aVersion = '1.0';
export const inputModes = ['text/plain'];
export const outputModes = ['text/plain', 'application/json'];

type Project = ReturnType<typeof projectDetail>;
type Unit = Project['units'][number];
type Answer = { text: string; data: Record<string, unknown> };

const NUMBERS = ['studio', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** Subjects the pages explain in words. These go to site search, even when the question also says "price" or "apartment". */
const EXPLAINED = /visa|residency|\btax|\bvat\b|school|nurser|universit|hospital|clinic|drive|minutes|airport|\badgm\b|market|transaction|freehold|foreign|mortgage|\bloans?\b|attorney|\bpoa\b|notar|contract|\bspa\b|refund|cancel|terminat|smaller|\brent|yield|\broi\b|\bfees?\b|registration|charge|method|credit card|cheque|amenit|\bgym\b|\bpool|sauna|cinema|concierge|\bservices?\b|developer|\bwho\b|\bwhere\b|escrow|\blaw|\brules?\b|resale|resell/i;
const PAYMENT = /\bpay|instal|deposit|schedule|hand-?over/i;
const HOMES = /\bpric|\bcosts?\b|how much|cheap|expensive|budget|\baed\b|\bsizes?\b|sq\.? ?ft|square|\bunits?\b|apartment|\bflats?\b|\bhomes?\b|\bhouses?\b|residence|penthouse|\bvillas?\b|floor ?plan|complet|ready/i;
const LISTING = /\b(projects|developments|listings|portfolio)\b/i;
const AVAILABILITY = /availab|sold|vacan|in stock|\bleft\b|remaining/i;
const OTHER_EMIRATE = /dubai|sharjah|ajman|fujairah|ras al[ -]khaimah|umm al[ -]quwain/i;

/** The most a question says it will pay, in AED. Small bare numbers, such as "under 3", are ignored. */
const budgetIn = (q: string) => {
  const m = q.match(/(?:under|below|less than|cheaper than|up to|at most|max(?:imum)?(?: of)?|within|budget(?: is| of)?)\s*(?:aed|dhs?)?\s*(\d[\d,]*(?:\.\d+)?)\s*(m\b|mn\b|million|k\b|thousand)?/i);
  if (!m) return;
  const n = Number(m[1].replaceAll(',', '')) * (/^m/i.test(m[2] ?? '') ? 1e6 : m[2] ? 1e3 : 1);
  return n >= 10_000 ? n : undefined;
};

const wantedUnits = (q: string) => {
  const digits = q.match(/\b(\d)(?:\.5)?[\s-]*(?:bed|bdr|br\b)/i)?.[1];
  const word = q.match(new RegExp(`\\b(${NUMBERS.slice(1).join('|')})(?: and a half)?[\\s-]*bed`, 'i'))?.[1];
  const bedrooms = digits ? Number(digits) : word ? NUMBERS.indexOf(word.toLowerCase()) : /\bstudios?\b/i.test(q) ? 0 : undefined;
  const kind = /town-?\s?house/i.test(q) ? 'townhouse' : /penthouse/i.test(q) ? 'penthouse' : /\bvillas?\b/i.test(q) ? 'villa' : /apartment|\bflats?\b/i.test(q) ? 'apartment' : undefined;
  return { bedrooms, kind, named: bedrooms !== undefined || (kind !== undefined && kind !== 'apartment') };
};

const contactLine = `Availability is not published. A person can ask for it at ${absolute('/contact')}.`;
const intro = (p: Project) => `${p.name} by ${p.developer}, ${p.location}. ${p.tenure}. Completion anticipated ${p.completion}. Figures updated ${p.updated}.`;
const unitLine = (u: Unit) => `- ${u.name} (${u.detail.toLowerCase()}): from ${aed(u.priceFrom)}, ${sqft(u.sizeSqFt.min, u.sizeSqFt.max)}, ${u.homes} homes in the building`;

function homes(p: Project, q: string): Answer {
  const { bedrooms, kind, named } = wantedUnits(q);
  const budget = budgetIn(q);
  const found = p.units.filter((u) => (budget === undefined || u.priceFrom <= budget) && (bedrooms === undefined || u.bedrooms === bedrooms) && (kind === undefined || u.kind === kind));
  const units = found.length ? found : p.units;
  const lines = [intro(p)];
  if (!found.length) lines.push(`It has no home of the type asked for${budget === undefined ? '' : ` with a starting price up to ${aed(budget)}`}. These are its homes:`);
  else if (budget !== undefined) lines.push(`Homes with a starting price up to ${aed(budget)}:`);
  lines.push('', ...units.map(unitLine));
  if (PAYMENT.test(q)) {
    if (named && found.length) for (const u of units) lines.push('', `Payment plan for the ${u.name} at its starting price:`, ...u.payments.map((s) => `- ${s.label}, ${s.due}: ${s.percent}%, ${aed(s.amount)}`));
    else lines.push('', 'Payment plan for every home:', ...p.units[0].payments.map((s) => `- ${s.label}, ${s.due}: ${s.percent}%`));
  }
  lines.push('', `Source: ${p.url}`);
  const { id, name, developer, location, completion, currency, updated, url } = p;
  return { text: lines.join('\n'), data: { project: { id, name, developer, location, completion, currency, updated, url }, exactMatch: found.length > 0, units } };
}

async function passages(q: string): Promise<Answer | undefined> {
  const hits = (await search(q, 3, 0.6)).map(({ path, ...hit }) => ({ ...hit, url: absolute(path) }));
  if (!hits.length) return;
  return { text: ['The closest passages on velbay.com:', ...hits.map((h) => `\n${h.title}\n${h.text}\nSource: ${h.url}`)].join('\n'), data: { passages: hits } };
}

export async function answer(q: string): Promise<Answer> {
  const entries = await getProjects();
  const lower = q.toLowerCase();
  const named = entries.filter((p) => lower.includes(p.data.name.toLowerCase()));
  const projects = named.length ? named : entries;
  // A question about a district without a project must not be answered with another district's prices.
  const area = (await getAreas()).find(({ slug, data: n }) => lower.includes(n.name.toLowerCase().replace(/^al | island$/g, '')) && !projects.some((p) => p.data.area === slug))?.data.name;
  const elsewhere = area !== undefined || OTHER_EMIRATE.test(q);
  const explained = elsewhere || EXPLAINED.test(q);
  const asksHomes = wantedUnits(q).named || HOMES.test(q) || PAYMENT.test(q) || AVAILABILITY.test(q);
  const aboutHomes = !elsewhere && (wantedUnits(q).named || (!explained && asksHomes));

  const parts: Answer[] = [];
  if (aboutHomes) parts.push(...projects.map((p) => homes(projectDetail(p), q)));
  else if (elsewhere ? asksHomes || LISTING.test(q) : LISTING.test(q) && !explained) {
    const list = entries.map(projectSummary);
    parts.push({ text: [`${elsewhere ? 'velbay.com lists no homes for sale there. ' : ''}Projects on velbay.com:`, ...list.map((p) => `- ${p.name} by ${p.developer}, ${p.location}: ${p.residences} homes from ${aed(p.priceFrom)}, completion anticipated ${p.completion}. Updated ${p.updated}. Source: ${p.url}`)].join('\n'), data: { projects: list } });
  }
  if (explained || !parts.length) parts.push(...[(await passages(q)) ?? (area && (await passages(area)))].filter((x) => typeof x === 'object'));
  if (!parts.length) return {
    text: `Nothing on velbay.com answers that. Ask about projects, home types, starting prices, sizes, payment plans, fees, amenities, Al Reem Island, or the rules for buying in Abu Dhabi. A person can write to Velbay at ${absolute('/contact')}.`,
    data: { found: false },
  };
  if (AVAILABILITY.test(q)) parts.push({ text: contactLine, data: { availability: 'not published' } });
  return { text: [...parts.map((p) => p.text), notice].join('\n\n'), data: { found: true, answers: parts.map((p) => p.data), notice } };
}

/** Error names and codes from section 5.4 of the A2A specification. */
const ERRORS = {
  PARSE_ERROR: [-32700, 'The body is not valid JSON.'],
  INVALID_REQUEST: [-32600, 'The body is not a single JSON-RPC 2.0 request with an id.'],
  METHOD_NOT_FOUND: [-32601, 'No such method.'],
  INVALID_PARAMS: [-32602, 'The params are not valid for this method.'],
  INTERNAL: [-32603, 'The request could not be answered.'],
  RATE_LIMITED: [-32000, 'Too many requests. Try again later.'],
  TASK_NOT_FOUND: [-32001, 'This agent answers with messages and creates no tasks.'],
  PUSH_NOTIFICATION_NOT_SUPPORTED: [-32003, 'Push notifications are not supported.'],
  UNSUPPORTED_OPERATION: [-32004, 'This operation is not supported.'],
  CONTENT_TYPE_NOT_SUPPORTED: [-32005, `Send text parts, and accept one of ${outputModes.join(', ')}.`],
  VERSION_NOT_SUPPORTED: [-32009, `Send the header "A2A-Version: ${a2aVersion}".`],
} as const;
type Reason = keyof typeof ERRORS;
type Id = string | number | null;

export const rpcError = (reason: Reason, id: Id = null, detail?: string) => ({
  jsonrpc: '2.0', id,
  error: { code: ERRORS[reason][0], message: detail ?? ERRORS[reason][1], data: [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason, domain: 'a2a-protocol.org' }] },
});

const Request = z.object({ jsonrpc: z.literal('2.0'), id: z.union([z.string().max(200), z.number(), z.null()]), method: z.string(), params: z.unknown() });
const TaskId = z.object({ id: z.string().min(1) });
const CONTENT = ['text', 'raw', 'url', 'data'];
const Send = z.object({
  message: z.object({
    messageId: z.string().min(1).max(200),
    role: z.literal('ROLE_USER'),
    contextId: z.string().max(200).optional(),
    taskId: z.string().optional(),
    parts: z.array(z.record(z.unknown()).refine((p) => CONTENT.filter((k) => k in p).length === 1, 'A part holds exactly one of text, raw, url or data.')).min(1).max(20),
  }),
  configuration: z.object({ acceptedOutputModes: z.array(z.string()).optional() }).optional(),
});

const UNSUPPORTED: Record<string, Reason> = {
  SendStreamingMessage: 'UNSUPPORTED_OPERATION', SubscribeToTask: 'UNSUPPORTED_OPERATION', GetExtendedAgentCard: 'UNSUPPORTED_OPERATION',
  CreateTaskPushNotificationConfig: 'PUSH_NOTIFICATION_NOT_SUPPORTED', GetTaskPushNotificationConfig: 'PUSH_NOTIFICATION_NOT_SUPPORTED',
  ListTaskPushNotificationConfigs: 'PUSH_NOTIFICATION_NOT_SUPPORTED', DeleteTaskPushNotificationConfig: 'PUSH_NOTIFICATION_NOT_SUPPORTED',
};

async function send(params: unknown, id: Id) {
  const parsed = Send.safeParse(params);
  if (!parsed.success) return rpcError('INVALID_PARAMS', id, `${parsed.error.issues[0].path.join('.') || 'params'}: ${parsed.error.issues[0].message}`);
  const { message, configuration } = parsed.data;
  if (message.taskId) return rpcError('TASK_NOT_FOUND', id);
  if (message.parts.some((p) => !('text' in p))) return rpcError('CONTENT_TYPE_NOT_SUPPORTED', id);
  if (message.parts.some((p) => typeof p.text !== 'string')) return rpcError('INVALID_PARAMS', id, 'message.parts: text must be a string.');
  const question = message.parts.map((p) => p.text).join('\n').trim();
  if (!question || question.length > 1000) return rpcError('INVALID_PARAMS', id, 'message.parts: send a question of 1 to 1000 characters.');

  const accepted = configuration?.acceptedOutputModes ?? [];
  const takes = (mode: string) => !accepted.length || accepted.some((a) => [mode, '*/*', `${mode.split('/')[0]}/*`].includes(a.split(';')[0].trim().toLowerCase()));
  if (!outputModes.some(takes)) return rpcError('CONTENT_TYPE_NOT_SUPPORTED', id);
  const { text, data } = await answer(question);
  const parts = [...(takes('text/plain') ? [{ text, mediaType: 'text/plain' }] : []), ...(takes('application/json') ? [{ data, mediaType: 'application/json' }] : [])];
  return { jsonrpc: '2.0', id, result: { message: { messageId: crypto.randomUUID(), contextId: message.contextId || crypto.randomUUID(), role: 'ROLE_AGENT', parts } } };
}

/** Answers one JSON-RPC request. `version` is the A2A-Version the client named; the spec reads a missing one as 0.3. */
export async function handle(body: string, version: string | null) {
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return rpcError('PARSE_ERROR');
  }
  const parsed = Request.safeParse(json);
  if (!parsed.success) return rpcError('INVALID_REQUEST');
  const { id, method, params } = parsed.data;
  if (version?.trim() !== a2aVersion) return rpcError('VERSION_NOT_SUPPORTED', id);
  if (method === 'SendMessage') return send(params, id);
  if (method === 'GetTask' || method === 'CancelTask') return rpcError(TaskId.safeParse(params).success ? 'TASK_NOT_FOUND' : 'INVALID_PARAMS', id);
  if (method === 'ListTasks') return { jsonrpc: '2.0', id, result: { tasks: [], nextPageToken: '', pageSize: 50, totalSize: 0 } };
  return rpcError(Object.hasOwn(UNSUPPORTED, method) ? UNSUPPORTED[method] : 'METHOD_NOT_FOUND', id);
}
