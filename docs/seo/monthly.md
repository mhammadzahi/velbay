# Monthly SEO routine

Run this once a month, about a day after a Monday Site Audit. It takes one Search Console export and one prompt.

## 1. Export from Google Search Console

Open the `velbay.com` property, then **Performance > Search results**. Choose **Date: Compare > Last 28 days to previous period**, then **Export > Download CSV**. Unzip it into `docs/seo/gsc/YYYY-MM/`. Do the same from **Indexing > Pages** if that report shows errors.

## 2. Export positions from Semrush

Open **Position Tracking > velbay.com**, choose a campaign, open **Overview**, set the last 30 days and export CSV. Save each file as `docs/seo/positions/YYYY-MM/<campaign>.csv`. The export is free. Reading positions through the API costs 100 units for every keyword.

## 3. Paste this prompt into Claude Code

```text
Monthly SEO review for velbay.com. Follow docs/seo/monthly.md.

Rules
- Semrush MCP, project 32556026. Use at most 2,500 units. Say the estimate before each batch and the units left at the end.
- Do not create campaigns, add keywords or change settings. Adding a keyword costs 100 units.
- Do not use any Search Console MCP. Read the export in docs/seo/gsc/.
- Invent nothing. If data is missing or too thin to judge, say so.
- Change no site files, and do not commit or deploy, until I approve.

Read first
- docs/seo/plan.md, docs/seo/keywords.md and the newest file in docs/seo/reports/.
- This month's folders in docs/seo/gsc/ and docs/seo/positions/, and last month's.

Collect from Semrush, and save raw rows in docs/seo/raw/
1. Site Audit: info and snapshots, then issue_details only for issues that are new or grew.
2. Position Tracking: tracking_overview_organic and tracking_visibility_organic for each campaign.
3. resource_organic for velbay.com in ae, uk, us and in, at most 25 rows each.
4. backlinks_overview for velbay.com, then backlinks_refdomains sorted by first_seen_desc, at most 15 rows.

Compare with last month
- Positions: gained, lost, entered the top 10, 20 and 100, by campaign.
- Search Console: clicks, impressions, CTR and position by query, page and country. List queries at positions 5 to 20 with many impressions, and pages with a low CTR for their position.
- Audit: new, fixed and remaining issues. Ignore the known ones below.
- Keywords: new queries that no page answers, and two pages ranking for the same query.
- Backlinks: new and lost real sites. Count spam links in one line; do not list them.
- Facts due for a new check: anything on the site with a source or a date older than 90 days.

Write docs/seo/reports/YYYY-MM.md with
1. A summary of five lines at most, for a reader who is not an SEO specialist.
2. A table of the numbers: this month, last month, change.
3. At most five next actions: action, page, reason with its number, value, effort.
Then stop and ask which actions I approve.
```

## Known audit notices to ignore

| Notice | Why it is fine |
| --- | --- |
| Invalid robots.txt line | `Content-Signal` states the AI permissions. Semrush does not know it; crawlers skip lines they do not know |
| Pages blocked from crawling: `/search?q=...` | Search results are `noindex` on purpose |
| Low word count on `/search` and `/contact` | A search box and a form |
| Low text to HTML ratio | Not a ranking factor |
| Only one internal link to `https://velbay.com` | Semrush counts it separately from `https://velbay.com/` |

## Tracking set up on 31 December 2026

| Campaign | ID | Keywords | State |
| --- | --- | --- | --- |
| United States, English | 32556026_6069229 | 16 | Running |
| United Kingdom, English | 32556026_6069329 | 15 | Running |
| India, English | 32556026_6069337 | 15 | Running |
| Abu Dhabi city, Arabic | 32556026_6069325 | 0 | Waiting for Arabic pages |
| Abu Dhabi city, English | None yet | 30 | Create in Semrush, see below |
| Dubai city, English | None yet | 30 | Create in Semrush, see below |

The three running campaigns also track five competitors: abudhabioffplan.ae, abu-dhabi.realestate, psinv.net, mpinv.ae and metropolitan.realestate. Semrush lists all of them as desktop, although mobile was requested for the new ones. Check the device in the campaign settings.

Site Audit runs every Monday.

### Create the two UAE campaigns

The API cannot choose a language, and UAE cities default to Arabic, so these need the Semrush website. Button names may differ slightly.

1. Open **Position Tracking**, choose **velbay.com**, and add a new campaign or location.
2. Set Google, **Mobile**, location **Abu Dhabi, Abu Dhabi, United Arab Emirates**, language **English**. Business name: Velbay.
3. Paste the keywords below, then add the five competitors above.
4. Repeat for **Dubai, Dubai, United Arab Emirates**.

```text
velbay
o1 d1strict
o1 district tower 1
o1 district reem island
object 1 abu dhabi
off plan abu dhabi
abu dhabi off plan
off plan projects in abu dhabi
off plan properties abu dhabi
new projects in abu dhabi
abu dhabi property
abu dhabi real estate
property for sale in abu dhabi
apartments for sale in abu dhabi
flats for sale in abu dhabi
2 bedroom apartment for sale in abu dhabi
3 bedroom apartment for sale in abu dhabi
townhouse for sale in abu dhabi
al reem island apartments for sale
apartments for sale in reem island
al reem island
al reem island abu dhabi
where is al reem island
buy property in abu dhabi
freehold property in abu dhabi
freehold areas in abu dhabi
can foreigners buy property in abu dhabi
what is off plan property
golden visa uae
golden visa abu dhabi
```
