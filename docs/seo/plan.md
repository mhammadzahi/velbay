# SEO, GEO and AIO plan

31 December 2026. **Items 2, 3, 5, 6, 7, 8, 10 and 16 are approved and built, not yet deployed.** Item 16 still needs two campaigns created by hand, see [`monthly.md`](monthly.md). The other items are waiting for a decision. Evidence is in [`keywords.md`](keywords.md). Numbers are monthly searches and KD in the UAE unless a country is named. "Value" is a judgement, not a traffic forecast.

| ID | Action | Page | Keywords | Market | Language | Value | Effort |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Show the licence and advertising permit numbers | Footer, tower page, contact | None | All | EN | Essential: legal and trust | Small, needs your numbers |
| 2 | Let crawlers see that `/thank-you` is `noindex`: remove its `Disallow` line | robots.txt | None | All | n/a | Low | Small |
| 3 | Send the HSTS header | Server configuration | None | All | n/a | Low | Small, on the server |
| 4 | Put a CDN in front of the site | Whole site | None | Foreign markets | n/a | Medium: first byte took 0.9 s in my test | Small, in Cloudflare |
| 5 | Retitle and add a short direct answer | `/` | abu dhabi off plan (320, 4); new projects in abu dhabi (170, 16) | UAE, UK | EN | High | Small |
| 6 | Widen the guide to cover how to buy, freehold areas and off-plan protection | `/investor-guide` | buy property in abu dhabi (320, 12; UK 90, 22); freehold property abu dhabi (110, 5); freehold areas (50, 17) | UAE, UK, US, India | EN | High: best mix of intent and difficulty | Medium |
| 7 | Add prices, buying facts and a location answer | `/neighborhoods/al-reem-island` | al reem island (60,500, 35); al reem island apartments for sale (30, 9) | UAE | EN | Medium: many visits, few buyers | Small |
| 8 | Name the developer and area in headings and answers | `/projects/o1-district-tower-1` | O1 D1STRICT, Object 1 (no data) | UAE, UK, US | EN | High for enquiries, low volume | Small |
| 9 | New page: who Velbay is, licence, how it is paid, who writes | `/about` | real estate companies in abu dhabi (1,000, 23) | UAE | EN | High for trust, low for ranking | Small, needs your facts |
| 10 | New guide: Golden Visa through off-plan property | `/guides/golden-visa-off-plan` | golden visa uae (3,600, 50); golden visa dubai (UK 2,400, KD 6; India 9,900, KD 62) | UK, India, UAE | EN | Medium: strong AI-answer candidate, wide audience | Medium |
| 11 | Arabic version of the five main pages, with right-to-left layout | `/ar/...` | جزيرة الريم (6,600, 22); عقارات ابوظبي (320, 20); شقق للبيع في ابوظبي (260, 15) | UAE, Saudi Arabia, Egypt | AR | High | Large, needs a native reviewer |
| 12 | Developers in Abu Dhabi | `/developers` | developers in abu dhabi (390, 25) | UAE | EN | Medium | Medium, needs your confirmed list |
| 13 | French, then German | `/fr/...`, `/de/...` | achat appartement abu dhabi (France 70, 5); immobilien abu dhabi (Germany 40) | France, Germany | FR, DE | Low now, high with a Dubai project | Large. Wait |
| 14 | Dubai buyer guide and projects | `/dubai/...` | off plan dubai (1,600, 35); freehold question (1,000, 22) | All | EN | Highest volume | Wait for a real Dubai project |
| 15 | Press and profile links | Other sites | None | UAE, UK | EN | High for a new domain | Medium, ongoing |
| 16 | Tracking, weekly audit and `monthly.md` | Semrush | See below | UAE, UK, US, India | EN, then AR | Essential to measure any of this | Small |

## Keyword map: one intent per page

| Page | Intent | Main term |
| --- | --- | --- |
| `/` | See off-plan homes in Abu Dhabi | abu dhabi off plan |
| `/projects/o1-district-tower-1` | Assess or enquire about this tower | O1 D1STRICT Tower 1 |
| `/neighborhoods/al-reem-island` | Understand the area | al reem island |
| `/investor-guide` | Learn how to buy | buy property in abu dhabi |
| `/guides/golden-visa-off-plan` | Check visa eligibility | golden visa off-plan property |
| `/about` | Check who Velbay is | velbay |
| `/developers` | Compare developers | developers in abu dhabi |

The guide keeps a two-sentence Golden Visa summary and links to the new page, so the two do not compete.

## Not proposed

- **Rental pages**, until there are real rentals.
- **A page for each Reem Island building.** Searches are high, but most are for finding an address or renting, and Velbay has nothing unique to say. They would be doorway pages.
- **Country pages** ("Buying from the UK"). They need tax and money-transfer advice from someone qualified.
- **Pages for the other five emirates.** Nothing to sell there yet.

## Languages and hreflang

Order: English, Arabic, then French and German with a Dubai project. Dutch, Italian and Russian after that. Each translated page points to every version of itself, for example `en`, `ar` and `x-default` (English). A language is published only after a native speaker has reviewed it, and only pages that exist in it get a tag.

## Links and press

No bought links. Do not start before item 1 is done.

| Target | Why | Angle |
| --- | --- | --- |
| Gulf News, Khaleej Times, The National | Link to abu-dhabi.realestate | The paid-up rule for off-plan Golden Visas |
| Arabian Business, Aletihad | Link to abu-dhabi.realestate | Same, or a comment on Reem Island prices |
| Zawya | Links to several competitors | Company news |
| Object 1 | Your developer | A link from its partner or broker page, if it has one |
| Crunchbase, LinkedIn, Google Business Profile | Two competitors use Crunchbase | Company facts. The Google profile needs a real address |

The existing spam links need no action: do not use the disavow tool unless Search Console shows a manual action.

## Tracking (item 16)

Campaigns, keywords, competitors and the monthly prompt are in [`monthly.md`](monthly.md).
