/** Market figures as published in the O1 D1STRICT Tower 1 brochure, with its cited sources. */
export const market = [
  { value: 'AED 171bn', label: 'Real estate transactions, January to September 2026', detail: 'About USD 46.6bn, up 76% year on year. Includes mortgages.' },
  { value: '121', label: 'Nationalities among non-resident investors', detail: 'Top sources: UK, China, Russia, US, France and Germany.' },
  { value: 'AED 17.2bn', label: 'Invested by non-resident individuals in nine months', detail: 'More than double the AED 8.2bn of all of 2025.' },
  { value: '70%', label: 'Of residential sales value came from foreign buyers', detail: 'First half of 2026, including resident expatriates.' },
  { value: 'No. 1', label: 'Al Reem Island, by total transaction value and by sales count', detail: 'AED 29.9bn of transactions in nine months, and about 6,100 sales.' },
  { value: '+18–22%', label: 'Annual rise in Al Reem apartment prices', detail: 'As measured by two independent consultancies.' },
];
export const marketSources =
  'Sources: ADREC (January to September 2026, published 7 November 2026); Savills (H1 2026); Knight Frank (year to June 2026); ValuStrat (Q3 2026). Past performance is not a guide to future returns.';

export const fundamentals = [
  { title: 'A growing population', text: '4.14 million residents in 2024: up 7.5% in one year and 51% in ten years, with the workforce up 9%.' },
  { title: 'A dollar-pegged currency', text: 'The dirham has been fixed at 3.6725 to the US dollar since 1997, so dollar-based investors see no exchange-rate swings.' },
  { title: 'A transparent market', text: 'In JLL’s 2026 index Abu Dhabi rose eight places to 33rd and entered the “Transparent” tier, the largest gain of any market assessed.' },
  { title: 'Freehold for foreigners', text: 'Foreign buyers can own property outright in designated investment zones. Al Reem Island is one of them; ADREC counted 50 zones in mid-2026.' },
];

export const adgm = [
  { title: 'Common law', text: 'ADGM applies English common law, with its own independent courts.' },
  { title: 'Clear title', text: 'Since 2025 ownership is proven by entry in the ADGM property register.' },
  { title: 'Fully digital', text: 'Buy, sell, transfer and mortgage online through ADGM’s AccessRP platform.' },
  { title: 'Off-plan safety', text: 'Off-plan payments go into regulated project (escrow) accounts.' },
  { title: 'No rent freeze', text: 'Abu Dhabi’s June 2026 rent freeze does not apply on Al Reem. ADGM caps rent rises at 5% a year at renewal.' },
];
export const adgmSources = 'Sources: ADGM; Real Property and Off-Plan Regulations 2024; ADREC to The National (2 June 2026). As of November 2026.';

export const taxes = [
  { item: 'Annual property tax', rate: '0%' },
  { item: 'Tax on rental income*', rate: '0%' },
  { item: 'Tax on gains when you sell*', rate: '0%' },
];
export const taxNote =
  '* For individuals holding property in their own name, with no business licence needed (UAE Cabinet Decision No. 49 of 2023). Your home country may still tax this income or gain: take advice where you are tax-resident.';

export const costs = [
  { title: 'Registration fee', text: 'Paid once on transfer: 2% of the price. ADGM rules charge the seller; check your contract.' },
  { title: 'Service charges', text: 'Paid yearly per square foot. The rate is set per building for upkeep and facilities.' },
  { title: 'Management', text: 'If an agent lets and runs the apartment, a fee taken as a share of the rent.' },
];

/** Areas the UAE Government portal names as open to foreign owners in Abu Dhabi. Read on 31 December 2026. */
export const freeholdSource = {
  text: 'UAE Government portal, Expatriates buying a property in the UAE',
  url: 'https://u.ae/en/information-and-services/moving-to-the-uae/expatriates-buying-a-property-in-the-uae',
  updated: '2 November 2026',
};
export const freeholdAreas = ['Al Reem Island', 'Saadiyat Island', 'Yas Island', 'Al Maryah Island', 'Al Raha Beach', 'Masdar City', 'Al Reef', 'Lulu Island', 'Sayh Al Sedairah'];

/** Checked against the Abu Dhabi Residents Office page on 31 December 2026. */
export const goldenVisaSource = {
  text: 'Abu Dhabi Residents Office, Golden Visa for real estate investors',
  url: 'https://adro.gov.ae/Visas/Types-of-Visas/Abu-Dhabi-Golden-Visa/Investors',
  checked: '31 December 2026',
};
export const federalVisaSource = {
  text: 'UAE Government portal, Golden visa',
  url: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa',
  updated: '30 December 2026',
};
export const goldenVisa = [
  { title: 'Threshold', text: 'AED 2 million (about USD 545,000). Several properties can be combined.' },
  { title: 'Off-plan homes', text: 'Abu Dhabi asks for evidence that at least AED 2 million has already been paid to the developer. The price alone is not enough.' },
  { title: 'Mortgages', text: 'Allowed, but your own capital in the property must be at least AED 2 million.' },
  { title: 'Family', text: 'Sponsor your spouse and children. You need no local sponsor yourself.' },
  { title: 'Time abroad', text: 'The visa stays valid even after more than six months outside the UAE.' },
  { title: 'Applying from abroad', text: 'Buyers who live outside the UAE can ask for a nomination by email.' },
];

export const buyingSteps = [
  { title: 'Choose and reserve', text: 'Select your apartment and sign a reservation.' },
  { title: 'Sign the SPA', text: 'In person, or through a power of attorney registered with ADGM.' },
  { title: 'Pay in stages', text: 'Pay by the payment plan into the project’s regulated escrow account.' },
  { title: 'Register', text: 'Your purchase is registered with the ADGM Registration Authority through its AccessRP platform.' },
  { title: 'Collect keys and let', text: 'At handover, appoint a property manager to find tenants and run the apartment for you.' },
];
