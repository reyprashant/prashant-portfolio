/**
 * Privacy policy copy. Plain language. Review before launch.
 */
export const privacyContent = {
  eyebrow: "Privacy",
  headingLines: ["PRIVACY", "POLICY."] as const,
  updated: "14 December 2026",
  intro:
    "This is the personal website of Prashant Adhikari, Pokhara, Nepal. It collects very little. This page explains what, why, and how to ask about it.",
  sections: [
    {
      id: "contact-form",
      title: "Contact form",
      paragraphs: [
        "When you send a message through the contact form, the name, email address, organisation, topic and message you type are sent to me so I can reply: they are saved in this site's private admin, which only I can sign in to, and may also be emailed to me. Email delivery uses Resend, an email service, which processes the message only to deliver it. Nothing is shared or sold.",
        "The form includes spam protection: a hidden field that only automated scripts fill in, a check on how quickly the form was submitted, and a limit on the number of submissions from one network address in a short period. Your network address is used for that limit only, held in memory for at most 15 minutes, and not written anywhere.",
        "When Cloudflare Turnstile is switched on, the form also runs Cloudflare's privacy-focused bot check, which does not set advertising cookies. Cloudflare's own privacy policy applies to that check.",
        "Messages stay in the admin and my inbox for as long as I need them to reply and follow up. Ask and I will delete yours from both.",
      ],
    },
    {
      id: "analytics",
      title: "Analytics",
      paragraphs: [
        "This site can use Google Analytics 4 to understand which pages are read, roughly where visitors come from, and which contact links are used. It is off until you choose Accept in the banner at the bottom of the page. If you choose Decline, or make no choice, no Google Analytics script is loaded and no analytics cookie is set.",
        "When it is on, Google Analytics records pages viewed, approximate location, device type and clicks on contact and social links such as email, LinkedIn, GitHub, Medium, Instagram and Facebook. It never receives what you type into the contact form. Google Analytics 4 does not log or store IP addresses. Advertising features and Google signals are not used.",
        "You can change your choice at any time with Cookie settings at the bottom of every page.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and local storage",
      paragraphs: [
        "The site itself sets no cookies. Your analytics choice is remembered in your browser's local storage under the name pa-analytics-consent, so the banner does not reappear on every page.",
        "Only if you accept analytics, Google Analytics sets its cookies (_ga and _ga_ followed by an ID) to tell returning visits apart. They expire after up to two years. Clearing your browser data removes them.",
      ],
    },
    {
      id: "external-links",
      title: "External links",
      paragraphs: [
        "Links to Zenox Academy, Diorite Innovation, AI Community in Nepal, LinkedIn, GitHub, Medium, Instagram and Facebook lead to sites with their own privacy policies.",
      ],
    },
    {
      id: "questions",
      title: "Questions",
      paragraphs: [
        "To ask what has been collected, or to have a message you sent deleted from my inbox, contact me through the contact page or LinkedIn.",
      ],
    },
  ],
};
