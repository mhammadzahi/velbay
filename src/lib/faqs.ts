import type { CollectionEntry } from 'astro:content';

export type Faq = { question: string; answer: string };
type Project = CollectionEntry<'projects'>['data'];
type Area = CollectionEntry<'neighborhoods'>['data'];

/** Anchor of a question on its page, shared by the FAQ section and the search index. */
export const faqId = (question: string) => question.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const homeFaqs = (project: Project, reem: Area): Faq[] => [
  reem.faqs[0],
  { question: 'What are the tax implications of owning property in Abu Dhabi?', answer: 'Individuals who hold property in their own name pay 0% annual property tax, 0% tax on rental income and 0% tax on gains when they sell. A registration fee of 2% applies once on transfer, and service charges are paid yearly. Your home country may still tax the income or gain.' },
  { question: 'What are the Golden Visa requirements for real estate?', answer: 'Owners of property worth AED 2 million or more, about USD 545,000, can apply for 10 years of renewable UAE residency. For an off-plan home, at least AED 2 million must already have been paid to the developer. Several properties can be combined to reach the threshold, and owners can sponsor their spouse and children of any age.' },
  project.faqs[0],
];

export const guideFaqs: Faq[] = [
  { question: 'Can foreigners buy property in Abu Dhabi?', answer: 'Yes. Foreigners, whether or not they live in the UAE, can own freehold property in Abu Dhabi’s designated investment zones. Al Reem Island is one of them, and ADREC counted 50 zones in mid-2026.' },
  { question: 'What is off-plan property?', answer: 'Off-plan property is a home bought before it is finished. You reserve from the plans, pay in stages during construction and receive the keys at handover. Completion dates are the developer’s estimate and can move.' },
  { question: 'What are the Golden Visa requirements for real estate in Abu Dhabi?', answer: 'Owners of property worth AED 2 million or more (about USD 545,000) can apply for 10 years of renewable UAE residency. For an off-plan home, at least AED 2 million must already have been paid to the developer. Several properties can be combined. Owners can sponsor a spouse and children of any age, and the visa stays valid after more than six months abroad.' },
  { question: 'What are the tax implications of buying property in Abu Dhabi?', answer: 'For individuals holding property in their own name, the UAE charges 0% annual property tax, 0% on rental income and 0% on gains when they sell, under UAE Cabinet Decision No. 49 of 2023. Your home country may still tax this income or gain.' },
  { question: 'Can I buy without travelling to Abu Dhabi?', answer: 'Yes. You can sign the sale and purchase agreement through a power of attorney registered with ADGM, and purchases on Al Reem Island are registered online through ADGM’s AccessRP platform.' },
  { question: 'How are off-plan payments protected?', answer: 'Off-plan payments on Al Reem Island go into regulated project escrow accounts under ADGM’s Real Property and Off-Plan Regulations 2024.' },
  { question: 'Which law governs property on Al Reem Island?', answer: 'ADGM law. Abu Dhabi Global Market applies English common law with its own independent courts, and since 2025 ownership has been proven by entry in the ADGM property register.' },
  { question: 'Is there currency risk for dollar investors?', answer: 'The dirham has been fixed at 3.6725 to the US dollar since 1997, so dollar-based investors have seen no exchange-rate swings against it.' },
];
