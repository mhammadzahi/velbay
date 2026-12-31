# Keyword map and market research

Source: Semrush, pulled 30 and 31 December 2026. Raw rows, parameters and cost are in [`raw/`](raw/) and [`raw/index.json`](raw/index.json). The proposed work is in [`plan.md`](plan.md). Volumes are monthly averages over 12 months. KD is Semrush's generic keyword difficulty (0 to 100), not adjusted for a new domain. A KD of 0 with no intent in the raw files means "not calculated", not "easy".

## Main findings

1. **Dubai has more searches and far more competition.** "Dubai real estate" has 5,400 searches a month at KD 59. "Abu Dhabi real estate" has 1,300 at KD 43.
2. **Abu Dhabi has terms a new site can win.** "Off plan abu dhabi" has 320 searches at KD 4, and "freehold property abu dhabi" 110 at KD 5.
3. **"Al Reem Island" is the largest relevant term**: 60,500 searches in the UAE, KD 35. Most of those people want a map, a rental or something to do. Expect visits, not many buyers.
4. **There is no data for "O1 District", in any spelling tried.** Demand for the project name cannot be measured yet.
5. **Some volumes mislead.** "Off plan projects in abu dhabi" (1,900) comes from one spike: the other months were 1% to 24% of it. The 2 and 3 bedroom terms for Abu Dhabi (480 and 210) also rest on one or two months. None of them should drive a decision.

## One main intent per page

| Page | Main intent | Keywords (UAE volume, KD) |
| --- | --- | --- |
| `/` | Off-plan and new homes in Abu Dhabi | off plan abu dhabi (320, 4); new projects in abu dhabi (170, 16); abu dhabi property (320, 14) |
| `/projects/o1-district-tower-1` | This tower, and buying an apartment on Al Reem | O1 D1STRICT Tower 1 (no data); al reem island apartments for sale (30, 9); 3 bedroom apartment for sale in abu dhabi (210, 12) |
| `/neighborhoods/al-reem-island` | What the island is and who can buy there | al reem island (60,500, 35) |
| `/investor-guide` | How to buy, and whether a foreigner can | buy property in abu dhabi (320, 12); freehold property abu dhabi (110, 5); freehold areas in abu dhabi (50, 17); can foreigners buy property in abu dhabi (20, no KD) |
| `/contact` | Contact Velbay | Brand only |

The Golden Visa for off-plan homes has its own page, `/guides/golden-visa-off-plan`. The broad term "golden visa uae" (3,600, KD 50) is held by strong sites and most searchers are not property buyers, so the page answers the narrower off-plan question. The investor guide keeps a short summary that links to it.

## Abu Dhabi and Dubai compared (UAE searches)

| Topic | Abu Dhabi | Dubai |
| --- | --- | --- |
| Off plan | 320, KD 4 | 1,600, KD 35 |
| Property for sale | 880, KD 23 | 2,900, KD 55 |
| Apartments for sale | 720, KD 37 | 5,400, KD 47 |
| New projects | 170, KD 16 | 480, KD 30 |
| Developers | 390, KD 25 | 720, KD 36 |
| Townhouse for sale | 70, KD 9 | 2,400, KD 42 |
| Freehold areas | 50, KD 17 | 170, KD 17 |
| Payment plan | No data | 260, KD 20; post-handover plan 210, KD 6 |
| Golden Visa | No data for the city | 2,900, KD 58 |
| Can foreigners buy | 20 | 170, KD 20 |

## Questions people ask

| Question | UAE volume, KD | Where it is answered |
| --- | --- | --- |
| What is off plan property | 320, 20 | Investor guide |
| Can foreigners (expats) buy property in Abu Dhabi | 20 each | Investor guide, Al Reem Island |
| How to get golden visa uae | 590, 48 | Investor guide |
| What is freehold property in Dubai | 1,000, 22 | Not yet: needs Dubai content |
| Can expats buy property in Dubai | 210, 17 | Not yet: needs Dubai content |
| How to sell off plan property in Dubai | 140, 8 | Not yet: needs Dubai content |
| Do you get residency if you buy property in Dubai | 140, 12 | Not yet: needs Dubai content |

## The seven emirates

| Emirate | Best term, UAE volume, KD | Page now? |
| --- | --- | --- |
| Dubai | apartments for sale in dubai, 5,400, 47 | When there is a real Dubai project |
| Abu Dhabi | property for sale in abu dhabi, 880, 23 | Covered by the current pages |
| Ajman | apartments for sale in ajman, 1,000, 27 | No: nothing to sell or say there |
| Sharjah | apartments for sale in sharjah, 590, 20 | No, same reason |
| Ras Al Khaimah | apartments for sale in ras al khaimah, 320, 19 | No, same reason |
| Umm Al Quwain | property for sale in umm al quwain, 30, 18 | No demand |
| Fujairah | apartments for sale in fujairah, 20 | No demand |

These terms show interest in buying *in* an emirate. Semrush reports the UAE as one country, so it cannot show which emirate a buyer lives in.

## Foreign markets

Monthly searches for buying terms, visa and rental terms left out. Each country was measured with its own list of 3 to 19 terms, and close variants overlap, so read the totals as an order of size. KD and CPC are weighted by volume.

| Priority | Market | Buying | Of which Abu Dhabi | Renting | KD | CPC, USD | Fit with homes from AED 2.018M |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | United Kingdom | 9,090 | 920 | 490 | 46 | 2.05 | Best: most Abu Dhabi interest, English |
| 2 | United States | 7,130 | 570 | 750 | 49 | 1.60 | Good, English |
| 3 | India | 21,700 | 260 | 6,810 | 46 | 0.63 | Mixed: largest volume, but low ad prices and many "flat price" searches |
| 4 | Germany | 6,910 | 180 | 1,990 | 20 | 0.78 | Good and easy, but about Dubai |
| 5 | France | 5,890 | 220 | 930 | 19 | 1.07 | Good and easy, but about Dubai |
| 6 | Saudi Arabia | 1,570 | 90 | 400 | 44 | 3.71 | Small volume, highest ad price |
| 7 | Netherlands | 2,520 | 30 | 170 | 10 | 1.26 | Easiest terms, about Dubai |
| 8 | Canada, Australia | 1,650 and 1,830 | 170 and 80 | 500 and 160 | 48, 54 | 1.55, 1.82 | English pages already serve them |

Lower priority: Turkey (5,490, of which 3,600 is the single term "dubai ev fiyatları", house prices), Pakistan (3,510), Russia (2,190), Italy (1,720), Spain (1,450), Poland (1,360), Switzerland (1,120), Ireland (560), Egypt (550), Belgium (530), South Africa (430), Kazakhstan (360), Kuwait (290), Qatar (270), Morocco (250), Singapore (230), Oman (170), Jordan (140), Bahrain (130), Lebanon (120), Nigeria (70), Hong Kong (50).

- **Outside the UAE, demand is for Dubai.** Abu Dhabi is about 10% of the measured buying searches in the UK, 8% in the US, 4% in France, 3% in Germany and 1% in India.
- **Google understates China and Russia.** Buyers there use Baidu and Yandex. Semrush has no China database, and Hong Kong returned almost nothing in Chinese. The brochure figures on the site name both among the top investors.
- **Gulf figures are small in number, not in value.** Saudi, Kuwaiti and Qatari ad prices are about USD 3.70 a click, the highest measured.

## Renting (kept separate: no rental pages until there are rentals)

| UAE term | Volume | KD |
| --- | --- | --- |
| apartments for rent in dubai | 14,800 | 44 |
| apartments for rent in abu dhabi | 6,600 | 39 |
| room for rent in abu dhabi | 6,600 | 22 |
| studio for rent in abu dhabi | 2,900 | 16 |
| شقق للايجار في ابوظبي | 2,900 | 22 |
| villa for rent in abu dhabi | 1,900 | 39 |
| شقق للايجار في دبي | 1,600 | 18 |
| apartments for rent in al reem island | 480 | 19 |
| short term rental abu dhabi | 210 | 15 |

Abroad, renting is searched most in India (6,600 for "apartments for rent in dubai"), Germany ("wohnung mieten dubai", 1,600, KD 14), Pakistan (1,300), France ("location appartement dubai", 880) and South Africa (720).

## More UAE terms (31 December)

| Topic | Terms (volume, KD) |
| --- | --- |
| Buying | buy property in abu dhabi (320, 12); buy apartment in abu dhabi (260, 38); flats for sale in abu dhabi (320, 40); houses for sale in abu dhabi (480, 23); villas for sale in abu dhabi (1,300, 36); studio for sale in abu dhabi (170, 9) |
| Companies | real estate companies in abu dhabi (1,000, 23, falling); real estate agents in abu dhabi (590, 35) |
| Rules | adrec (3,600, 39); tawtheeq (1,600, 22); escrow account dubai (140, 32); abu dhabi real estate market (110, 31) |
| Places | al maryah island (14,800, 16); hudayriyat island (1,600, 20); saadiyat island (6,600, 43); yas island (49,500, 42) |
| Reem Island buildings | mangrove place (8,100, 29); tamouh tower (2,900, 16); wave tower (2,900, 10); marina square (1,600, 16); sun tower (880, 21); y tower (390, 10); gate towers (260, 14) |
| Arabic | فلل للبيع في ابوظبي (480, 13); شراء شقة في ابوظبي (30, 9) |

No data in the UAE: every "Object 1" and "O1" spelling, rental yield for Abu Dhabi, Golden Visa with property or off-plan, non-resident mortgages, branded residences, registration and transfer fees. "Object 1 dubai" has 20 searches in the UK and 20 in the US.

## Search result features

- **AI Overviews appear on all 12 property terms returned for "abu dhabi for sale"**, and on "abu dhabi off plan", "off plan projects in abu dhabi", "freehold property in abu dhabi", "buy property in abu dhabi" and "al reem island". Being quoted there matters as much as ranking.
- "People also ask" appears on "buy property in abu dhabi", "freehold property in abu dhabi" and "off plan projects in abu dhabi".
- For "al reem island apartments for sale" nine of the first ten are portals and agencies with many listings. For "buy property in abu dhabi" one is a guide, by nord.ae. A site with one project has a better chance with guides than with "for sale" terms.
- Semrush has no result page for "off plan abu dhabi" or "freehold property abu dhabi".

## Who ranks, and the gaps

| Search | Who ranks |
| --- | --- |
| off plan projects in abu dhabi | alturaproperty.com, providentestate.com, propertyfinder.ae, abudhabioffplan.ae, timehomesrealestate.com |
| al reem island | Wikipedia, Bayut, al-reem-island.com, Instagram, Abu Dhabi Media Office |
| off plan projects in dubai | offplan-dubai.com, propertyfinder.ae, dxboffplan.com, opr.ae, emaar.com |

Real competitors by shared keywords with abudhabioffplan.ae: abu-dhabi.realestate (417 shared), psinv.net (301), mpinv.ae (255), aldar.com (223), gravity-re.com (130), royallp.com (123), metropolitan.realestate (309 of a much larger set).

What they have and Velbay does not:

- **District and building pages.** abudhabioffplan.ae gets most of its visits from them, in English, Arabic and Russian.
- **Arabic versions.** Two of the four most visited pages on abudhabioffplan.ae are Arabic, and metropolitan.realestate has several.
- **Market reports.** Crompton Partners' 2024 secondary market report is its second most visited page.
- **A plain explanation of off-plan buying.** metropolitan.realestate ranks for 15 terms with one. The guide now answers the question.

- **Building and street names.** abudhabioffplan.ae's visits come mostly from searches such as "nahel tower" and "hamdan street", not from buyers searching for homes. psinv.net does the same on Reem Island. This brings visits, but few of them are buyers.
- **Press links.** abu-dhabi.realestate is linked from gulfnews.com, khaleejtimes.com, thenationalnews.com, arabianbusiness.com and aletihad.ae.

Velbay's advantage is dated and sourced figures, including the Golden Visa rule for off-plan homes.

## AI visibility

Not available. Semrush's AI prompt tracking needs an Enterprise AIO subscription that this account does not have. See `launch.md` for a free manual check.

## Velbay's own backlinks

1,217 links from 1,158 domains, Authority Score 2, almost all spam (link shorteners, "fiverr-seo" and crypto domains). The domain was registered on 17 March 2026 and the first of these links was seen ten days later. This is typical of automated spam aimed at new domains. Velbay ranks for nothing yet, which is normal for a site this new.
