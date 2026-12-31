import type { CollectionEntry } from 'astro:content';

export type Faq = { question: string; answer: string };
type Project = CollectionEntry<'projects'>['data'];
type Area = CollectionEntry<'neighborhoods'>['data'];

/** Anchor of a question on its page, shared by the FAQ section and the search index. */
export const faqId = (question: string) => question.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const homeFaqs = (project: Project, reem: Area): Faq[] => [
  reem.faqs[0],
  { question: 'What are the tax implications of owning property in Abu Dhabi?', answer: 'Individuals who hold property in their own name pay 0% annual property tax, 0% tax on rental income and 0% tax on gains when they sell. A registration fee of 2% applies once on transfer, and service charges are paid yearly. Your home country may still tax the income or gain.' },
  { question: 'What are the Golden Visa requirements for real estate?', answer: 'Owners of property worth AED 2 million or more, about USD 545,000, can apply for renewable UAE residency, listed as 10 years by the Abu Dhabi Residents Office. For an off-plan home, at least AED 2 million must already have been paid to the developer. Several properties can be combined to reach the threshold, and owners can sponsor their spouse and children.' },
  project.faqs[0],
];

export const goldenVisaFaqs: Faq[] = [
  { question: 'Can I get a Golden Visa with an off-plan property in Abu Dhabi?', answer: 'Yes, once you have paid enough. The Abu Dhabi Residents Office asks off-plan buyers for a purchase agreement with an approved developer and evidence that at least AED 2 million has already been paid to that developer. Signing for a home priced at AED 2 million does not meet the rule.' },
  { question: 'Can I combine two properties to reach AED 2 million?', answer: 'The Abu Dhabi Residents Office sets a minimum total value for real estate that “is/are purchased”, which covers more than one property. Ask the office how it will count a mix of finished and off-plan homes before you rely on it.' },
  { question: 'Does a mortgage count towards the Golden Visa?', answer: 'The AED 2 million must be outside the mortgage. Mortgages through national banks are allowed on property worth more than AED 2 million, as long as your own capital is at least AED 2 million. On a home worth AED 5 million, the loan still owed cannot exceed AED 3 million.' },
  { question: 'Is the property Golden Visa valid for 5 or 10 years?', answer: 'The official pages differ. The Abu Dhabi Residents Office lists 10 years for real estate investors, while the UAE Government portal lists 5 years for real estate investment. Both describe a long-term visa with a AED 2 million minimum. Ask the Residents Office which term applies to you before you apply.' },
];

export const guideFaqs: Faq[] = [
  { question: 'Where can foreigners buy freehold property in Abu Dhabi?', answer: 'In designated investment zones. The UAE Government portal names Yas Island, Saadiyat, Al Reem, Al Maryah, Lulu Island, Al Raha Beach, Sayh Al Sedairah, Al Reef and Masdar City. ADREC counted 50 zones in mid-2026, so ask for the zone and the type of title before you reserve.' },
  { question: 'Can foreigners buy property in Abu Dhabi?', answer: 'Yes. Foreigners, whether or not they live in the UAE, can own freehold property in Abu Dhabi’s designated investment zones. Al Reem Island is one of them, and ADREC counted 50 zones in mid-2026.' },
  { question: 'What is off-plan property?', answer: 'Off-plan property is a home bought before it is finished. You reserve from the plans, pay in stages during construction and receive the keys at handover. Completion dates are the developer’s estimate and can move.' },
  { question: 'What are the Golden Visa requirements for real estate in Abu Dhabi?', answer: 'Owners of property worth AED 2 million or more (about USD 545,000) can apply for renewable UAE residency, listed as 10 years by the Abu Dhabi Residents Office. For an off-plan home, at least AED 2 million must already have been paid to the developer. Several properties can be combined. Owners can sponsor a spouse and children, and the visa stays valid after more than six months abroad.' },
  { question: 'What are the tax implications of buying property in Abu Dhabi?', answer: 'For individuals holding property in their own name, the UAE charges 0% annual property tax, 0% on rental income and 0% on gains when they sell, under UAE Cabinet Decision No. 49 of 2023. Your home country may still tax this income or gain.' },
  { question: 'Can I buy without travelling to Abu Dhabi?', answer: 'Yes. You can sign the sale and purchase agreement through a power of attorney registered with ADGM, and purchases on Al Reem Island are registered online through ADGM’s AccessRP platform.' },
  { question: 'How are off-plan payments protected?', answer: 'Off-plan payments on Al Reem Island go into regulated project escrow accounts under ADGM’s Real Property and Off-Plan Regulations 2024.' },
  { question: 'Which law governs property on Al Reem Island?', answer: 'ADGM law. Abu Dhabi Global Market applies English common law with its own independent courts, and since 2025 ownership has been proven by entry in the ADGM property register.' },
  { question: 'Is there currency risk for dollar investors?', answer: 'The dirham has been fixed at 3.6725 to the US dollar since 1997, so dollar-based investors have seen no exchange-rate swings against it.' },
];
