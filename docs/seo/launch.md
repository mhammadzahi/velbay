# Launch checklist for search

For whoever puts velbay.com online. Do the steps in order.

## Before the site goes live

- [ ] Build with `SITE_URL=https://velbay.com` (the default). Every canonical, sitemap and discovery file uses it.
- [ ] Set the SMTP variables and send one real enquiry. Check that it reaches info@velbay.com and that Reply goes to the sender.
- [ ] Set SPF, DKIM and DMARC for the domain, or enquiries may land in spam.
- [ ] Check that each social profile in `src/lib/site.ts` exists and belongs to Velbay. Remove any that does not.
- [ ] Set `published` and `updated` to the launch date.
- [ ] Redirect `http://` and `www.` to `https://velbay.com` with a 301.
- [ ] Run `npm run check:endpoints -- https://velbay.com` once it is live.

## Day 1: search engines

**Google Search Console**
1. Add a **Domain** property for `velbay.com` and verify it with the DNS TXT record.
2. Submit `https://velbay.com/sitemap.xml` under Sitemaps.
3. Use URL Inspection, then Request indexing, for the home page, Tower 1, Al Reem Island and the investor guide.

**Bing Webmaster Tools**
1. Import the site from Search Console, or verify it by DNS.
2. Submit the same sitemap. Copilot answers from Bing's index, so do not skip this.
3. Run `npm run indexnow` after this and every later deployment.

**Structured data**: test the home and Tower 1 pages in Google's Rich Results Test. Do not expect FAQ rich results. Google limits them, and the questions are there for readers and AI answers.

## Week 1: Semrush

**Site Audit**: create a project for `velbay.com`, crawl up to 100 pages, take pages from the sitemap, and repeat weekly. Expect these notices, which are intended: `/thank-you` is `noindex`, and `/api/enquiry` is blocked in robots.txt.

**Position Tracking**: Google, United Arab Emirates, English, mobile and desktop. Track velbay.com against propertyfinder.ae, bayut.com, abudhabioffplan.ae and providentestate.com.

| Group | Keywords |
| --- | --- |
| Brand | velbay; o1 district tower 1; o1 d1strict; o1 district reem island |
| Home | off plan abu dhabi; new projects in abu dhabi; abu dhabi property; off plan properties abu dhabi |
| Tower | al reem island apartments for sale; 3 bedroom apartment for sale in abu dhabi; townhouse for sale in abu dhabi |
| Area | al reem island |
| Guide | freehold property abu dhabi; freehold areas in abu dhabi; can foreigners buy property in abu dhabi; what is off plan property |

Add a second location, the United Kingdom, for the home and guide groups.

**AI answers**: once a month, ask ChatGPT, Gemini, Perplexity and Copilot these questions and note whether Velbay is cited: "Can foreigners buy property on Al Reem Island?", "Does an off-plan apartment in Abu Dhabi qualify for the Golden Visa?", "What is the payment plan at O1 D1STRICT Tower 1?"

## Months 1 to 3: links

Of the 35 sites that link to all five competitors checked, 33 are link farms (Authority Score 7 or less). Do not buy from them or copy them. Two are usable:

| Site | Score | How |
| --- | --- | --- |
| zawya.com | 48 | A press release with real news, such as the launch or a new project |
| getproperty.ae | 21 | Ask for an agency profile |

Our own suggestions, not from the link data:

| Target | How |
| --- | --- |
| Object 1 (object-1.com) | Ask to be listed as a selling agent, if the agreement allows it |
| Property Finder, Bayut, Dubizzle | Agency profiles. These need the brokerage licence |
| Google Business Profile | Needs a real office address |
| The National, Gulf News, Khaleej Times, Arabian Business | Offer comment or data, for example a quarterly look at district figures |

A sourced quarterly report on Abu Dhabi districts is the best candidate for earning links. Competitors' market reports get visits, and the site already holds the figures.

## What to expect

A new domain often takes weeks to be indexed and months to rank. Look for the brand and project name first, then the KD 4 to 17 terms. Review after 90 days and decide on the pages and languages proposed in [`keywords.md`](keywords.md).
