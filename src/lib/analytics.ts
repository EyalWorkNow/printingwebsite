import { db } from "./db";
import type { StoreId } from "./recs";

// Admin analytics: every report is one SQL query over the events table (lib/track.ts → api/track), for one store and
// the last `days` days. Orders/revenue come from the orders table (the source of truth), the rest from events.
const since = (days: number) => new Date(Date.now() - days * 86_400_000);
type Row = Record<string, unknown>;

export async function overview(store: StoreId, days: number) {
  const sql = await db(), from = since(days);
  const [k, s, ret, ord, daily, funnel, heat] = await Promise.all([
    sql`select count(distinct visitor)::int visitors, count(distinct session)::int sessions,
          count(*) filter (where type = 'page_view')::int pageviews, count(*) filter (where type = 'add_to_cart')::int carts,
          count(*) filter (where type = 'like')::int likes, count(*) filter (where type = 'click')::int clicks, count(*)::int events
        from events where store = ${store} and ts > ${from}`,
    sql`with s as (select session, count(*) filter (where type = 'page_view') pv, coalesce(sum(dur_ms) filter (where type = 'page_leave'), 0) d
                   from events where store = ${store} and ts > ${from} group by session)
        select coalesce(avg(d), 0)::float avg_ms, coalesce(avg((pv <= 1)::int), 0)::float bounce, coalesce(avg(pv), 0)::float pps from s`,
    sql`select count(*)::int n from (select visitor from events where store = ${store} and ts > ${from} group by visitor having count(distinct session) > 1) v`,
    sql`select count(*)::int n, coalesce(sum(total), 0)::float revenue from orders
        where created_at > ${from} and coalesce(data->>'store', 'print') = ${store} and status <> 'בוטלה'`,
    sql`select to_char(date_trunc('day', ts at time zone 'Asia/Jerusalem'), 'YYYY-MM-DD') d, count(distinct visitor)::int v,
          count(*) filter (where type = 'page_view')::int pv, count(*) filter (where type = 'add_to_cart')::int c
        from events where store = ${store} and ts > ${from} group by 1 order by 1`,
    sql`select count(distinct session)::int sessions,
          count(distinct session) filter (where type = 'page_view' and product_id is not null)::int product,
          count(distinct session) filter (where type = 'add_to_cart')::int cart,
          count(distinct session) filter (where type = 'page_view' and path like '%/checkout%')::int checkout,
          count(distinct session) filter (where type = 'order_placed')::int ordered
        from events where store = ${store} and ts > ${from}`,
    sql`select extract(dow from ts at time zone 'Asia/Jerusalem')::int dow, extract(hour from ts at time zone 'Asia/Jerusalem')::int h, count(*)::int n
        from events where store = ${store} and ts > ${from} and type = 'page_view' group by 1, 2`,
  ]);
  return { kpi: { ...k[0], ...s[0], returning: ret[0].n, orders: ord[0].n, revenue: ord[0].revenue } as Row, daily: daily as Row[], funnel: funnel[0] as Row, heat: heat as Row[] };
}

export async function pages(store: StoreId, days: number) {
  const sql = await db();
  return sql`select path, count(*) filter (where type = 'page_view')::int views, count(distinct visitor) filter (where type = 'page_view')::int uniq,
      coalesce(avg(dur_ms) filter (where type = 'page_leave'), 0)::float avg_ms, coalesce(avg((props->>'scroll')::int) filter (where type = 'page_leave'), 0)::float scroll,
      count(*) filter (where type = 'page_view' and props->>'entry' = 'true')::int entries
    from events where store = ${store} and ts > ${since(days)} and path is not null group by path
    having count(*) filter (where type = 'page_view') > 0 order by views desc limit 40`;
}

export async function products(store: StoreId, days: number) {
  const sql = await db();
  return sql`select product_id id, count(*) filter (where type = 'page_view')::int views, count(distinct visitor) filter (where type = 'page_view')::int uniq,
      coalesce(avg(dur_ms) filter (where type = 'page_leave'), 0)::float avg_ms, coalesce(sum(dur_ms) filter (where type = 'page_leave'), 0)::float total_ms,
      count(*) filter (where type = 'add_to_cart')::int carts, count(*) filter (where type = 'remove_from_cart')::int removed,
      count(*) filter (where type = 'like')::int likes, count(*) filter (where type in ('image_zoom', 'photo_view'))::int photos,
      count(*) filter (where type = 'size_select')::int sizes, count(*) filter (where type = 'add_blocked_no_size')::int blocked,
      count(*) filter (where type = 'rec_click')::int rec_clicks
    from events where store = ${store} and ts > ${since(days)} and product_id is not null group by 1 order by views desc, carts desc`;
}

export async function breakdowns(store: StoreId, days: number) {
  const sql = await db(), from = since(days);
  const [sources, devices, clicks, types, coupons, sizes, errors] = await Promise.all([
    sql`select coalesce(props->>'utm_source', props->>'ref', 'ישיר / לא ידוע') k, count(*)::int n
        from events where store = ${store} and ts > ${from} and type = 'page_view' and props->>'entry' = 'true' group by 1 order by n desc limit 15`,
    sql`select coalesce(props->>'device', '?') k, count(distinct session)::int n from events where store = ${store} and ts > ${from} and type = 'page_view' group by 1 order by n desc`,
    sql`select props->>'label' k, count(*)::int n, count(distinct visitor)::int u from events
        where store = ${store} and ts > ${from} and type = 'click' and coalesce(props->>'label', '') <> '' group by 1 order by n desc limit 30`,
    sql`select type k, count(*)::int n from events where store = ${store} and ts > ${from} group by 1 order by n desc`,
    sql`select props->>'code' k, count(*) filter (where type = 'coupon_apply')::int ok, count(*) filter (where type = 'coupon_invalid')::int bad
        from events where store = ${store} and ts > ${from} and type in ('coupon_apply', 'coupon_invalid') group by 1 order by 2 desc`,
    sql`select props->>'size' k, count(*)::int n from events where store = ${store} and ts > ${from} and type = 'size_select' group by 1 order by n desc`,
    sql`select props->>'msg' k, count(*)::int n from events where store = ${store} and ts > ${from} and type in ('js_error', 'order_error') group by 1 order by n desc limit 10`,
  ]);
  return { sources, devices, clicks, types, coupons, sizes, errors } as Record<string, Row[]>;
}

export async function sessions(store: StoreId, days: number, limit = 40) {
  const sql = await db();
  return sql`select session, visitor, min(ts) start, max(ts) last, count(*) filter (where type = 'page_view')::int pv, count(*)::int n,
      coalesce(sum(dur_ms) filter (where type = 'page_leave'), 0)::float d,
      max(coalesce(props->>'utm_source', props->>'ref')) filter (where props->>'entry' = 'true') src, max(props->>'device') device,
      bool_or(type = 'add_to_cart') cart, bool_or(type = 'order_placed') ordered
    from events where store = ${store} and ts > ${since(days)} group by session, visitor order by start desc limit ${limit}`;
}

/** One session's full timeline + its visitor's history. */
export async function journey(session: string) {
  const sql = await db();
  const ev = await sql`select ts, store, visitor, type, path, product_id, dur_ms, props from events where session = ${session} order by ts, id`;
  if (!ev.length) return null;
  const visitor = ev[0].visitor as string;
  const [hist] = await sql`select count(distinct session)::int sessions, min(ts) first, max(ts) last, count(*) filter (where type = 'page_view')::int pv,
      count(*) filter (where type = 'order_placed')::int orders from events where visitor = ${visitor}`;
  const others = await sql`select session, min(ts) start, count(*) filter (where type = 'page_view')::int pv from events where visitor = ${visitor}
      group by session order by start desc limit 20`;
  return { events: ev as Row[], visitor, hist: hist as Row, others: others as Row[] };
}

/** Landing-page conversions by campaign. WhatsApp clicks are intent, not confirmed leads. */
export async function campaignFunnel(days: number) {
  const sql = await db();
  return sql<{ source: string; campaign: string; visits: number; starts: number; leads: number; whatsapp: number }[]>`
    with visits as (
      select session,
        coalesce((array_agg(nullif(props->>'utm_source', '') order by ts) filter (where nullif(props->>'utm_source', '') is not null))[1], 'ישיר / לא ידוע') as source,
        coalesce((array_agg(nullif(props->>'utm_campaign', '') order by ts) filter (where nullif(props->>'utm_campaign', '') is not null))[1], '—') as campaign,
        bool_or(type = 'campaign_form_start') as started,
        bool_or(type = 'campaign_lead') as lead,
        bool_or(type = 'campaign_whatsapp') as whatsapp
      from events
      where store = 'print' and path = '/q1' and ts > ${since(days)}
        and type in ('campaign_view', 'campaign_form_start', 'campaign_lead', 'campaign_whatsapp')
      group by session
      having bool_or(type = 'campaign_view')
    )
    select source, campaign, count(*)::int visits,
      count(*) filter (where started)::int starts,
      count(*) filter (where lead)::int leads,
      count(*) filter (where whatsapp)::int whatsapp
    from visits group by source, campaign order by visits desc limit 30
  `;
}
