# ERPNext content on the marketing site

The development server reads the public CP03 gateway from `.env.development`. For a Vercel testing deployment, set `VITE_CMS_API_BASE_URL` in the **Preview** environment to the value in `.env.example` before building. Have the gateway operator allow the exact preview origin. An empty setting uses bundled content. Vite embeds this base address at build time. The browser retrieves the content at runtime.

| Website content | Published source | Behavior |
| --- | --- | --- |
| Desktop nav, drawer, Footer explore and legal links | Bootstrap navigation groups, matched by `nav_key` and approved destination | Existing routes and order are authoritative. |
| Header and drawer demo button | Unique internal `/demo` record with a stable `nav_key` in `navigation.header_ctas` | Publish this record with EN and FR labels to enable the shell-wide demo text. The current payload contains sign-in and sign-up only. |
| Sticky demo button | Unique internal `/demo` in `navigation.sticky_mobile_cta`, then the Header demo record | A configure record does not label the demo action. |
| Account links, contact channels and Footer copy | Header CTA labels, shell account labels, support email, primary phone, office address, tagline and copyright | Account destinations and the WhatsApp channel retain local configuration. |
| Brand images | Shell light, dark and Footer logos and favicon | Uploaded assets use the media endpoint. Static or failed assets use the bundled image. |
| Home hero | Edit the hero section heading, subheading, eyebrow, supporting introduction, workspace domain, and the six module selections, labels and icons. | Page Title and Page Subtitle provide fallbacks when the corresponding hero section fields are empty. The supporting introduction keeps its existing pricing visibility gate. |
| Closing band | Enabled final CTA section heading, subheading and CTA labels with matching destinations | Existing actions and localized fallbacks are preserved. |
| Modules, security, why and about | Localized names, benefits, security items, five Why cards, business paragraphs and three pillars. The module intro accepts `{{solo}}`, `{{start}}`, `{{business}}` and `{{professional}}`. The additional-module line accepts `{{amount}}`. | All 38 icon slots accept approved Lucide IDs. Local catalog values fill the templates. Existing price visibility gates apply to the prices card, additional-module line and pricing transparency paragraph. |
| Home pricing and metadata | The localized pricing disclaimer is the only field read from the protected pricing section, including when disabled. Home also reads the SEO title, public-price description and uploaded social image. | Plans, amounts, calculations and the hidden-price description remain local. |

Home requests `/page?slug=%2F&lang=en` or `lang=fr`. Each enabled section must have the expected section key and component type. A disabled commercial placeholder does not affect the other sections.

Run `npm run check:cms` for the runtime client and adapter tests or `npm run verify` for the complete repository checks. The browser refreshes active resources on navigation, language change, window focus and return to a visible tab. A CMS publish is observable on the next successful read.

For editorial acceptance, use the preview workflow in [the integration prompts](ANTIGRAVITY_CMS_PROMPTS.md). Record the deployment ID, verify a draft, publish and restore an approved EN/FR change, then confirm the deployment ID is still the same.
