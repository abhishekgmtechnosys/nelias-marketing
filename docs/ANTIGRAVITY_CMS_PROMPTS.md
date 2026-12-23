# NELIAS ERPNext CMS integration prompts for Antigravity

Run the prompts in order in the same project. Give Antigravity the shared instructions once, then one numbered prompt at a time. Each implementation stage must pass its tests before moving on.

## Shared instructions

Work in the NELIAS React repository and follow AGENTS.md. Use the existing JavaScript, Vite, React Router, react-i18next and UI kit conventions. Bootstrap is the ERPNext portal shell endpoint. Keep the approved component tree, styles, responsive behavior, routes, menu order, theme, keyboard interactions and feature gates. Use CMS data only for existing supported content slots. Keep the existing English and French translations and local assets as field-level fallbacks. Render localized CMS content through the project's i18n conventions without overwriting bundled fallback resources. Preserve approved accessibility text when the CMS lacks an equivalent.

Use public, unauthenticated GETs. Set VITE_CMS_API_BASE_URL to https://laptop-niuqf41e.tail050c49.ts.net/cms-home-v1 in the testing environment. The gateway depends on the CP03 backend computer being online. Use no secrets or new dependencies. Work on setup, shared layout and Home only. Leave pricing, calculations, legal text, forms and the other page integrations in their existing implementations. Make no commits, pushes or production deployments. At each stage report files changed, commands and results, and any acceptance test that still requires a preview or CMS editor.

## 1. Verify the environment and record the field mapping

Before editing React, inspect the current RootLayout, navigation config, shared CTA helpers, layout components, HomePage, its seven sections, Seo, the i18n setup, .env.example and existing checks. Run npm run verify for a baseline. From the approved Vercel origin, request bootstrap and home in en and fr. Check status, JSON readability, message.lang and response structure. Repeat from the exact integration preview origin when available. If that origin is blocked, report the exact origin for allowlisting and retest. Do not bypass browser CORS or change the production site for testing.

Use this read-only snippet in browser DevTools on the origin being tested. Record the origin and four results.

```js
const base = "https://laptop-niuqf41e.tail050c49.ts.net/cms-home-v1";
for (const resource of ["bootstrap", "home"]) {
  for (const lang of ["en", "fr"]) {
    const response = await fetch(`${base}/${resource}?lang=${lang}`, {
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const { message } = await response.json();
    console.log(location.origin, resource, lang, response.status, response.type,
      message.lang, Object.keys(message));
  }
}
```

Inspect actual nested records in both languages. Produce a compact mapping of component, existing content slot, CMS path and stable record key, local fallback, and controlling feature gate. Flag missing or ambiguous matches. Confirm how the public endpoint represents published records. Do not invent property names, match translated labels, or match records by array position.

## 2. Build and test the shared runtime client

Implement the smallest reusable CMS client and React data hook that fit this repo. Document the public base URL in .env.example. Preserve the /cms-home-v1 prefix when building URLs, normalize the active language to en or fr, and encode query parameters. Fetch at runtime with GET, credentials omitted, cache disabled, a bounded timeout and abort support. Validate HTTP success, JSON, the message envelope, language and endpoint-specific shape before using a result. Treat missing configuration as local-fallback mode. Build media URLs from published asset_key values through /media with lang. The media endpoint returns bytes.

Share in-flight requests by resource, parameters and language. Revalidate active resources on route changes, window focus and return to a visible tab. Coalesce overlapping events. Handle React Strict Mode, unmounts and quick language changes so a stale response cannot replace current content or cancel a request another consumer still needs. Keep the approved local UI visible during loading and errors. Resolve missing or blank fields individually. Validate links against their intended slot and supported destinations. Render CMS strings as text. Where markup is genuinely required, use a reviewed sanitizer already present in the project or limit the slot to plain text.

Use native node:test and mocked fetch for deterministic tests covering URLs, language, valid payloads, missing configuration, HTTP and JSON errors, malformed envelopes, wrong language, timeout, cancellation, duplicate consumers and late responses. Test media URL construction and link validation. Run the tests and npm run verify. Complete the shared client before wiring components.

## 3. Connect Bootstrap to the shared Header and Footer

Load bootstrap once per active language through the shared runtime mechanism at RootLayout. Trace UtilityBar, Header, MobileMenu, HeaderCtas, Footer, StickyMobileCta and shared logo or favicon consumers. Map confirmed existing slots from message.shell and message.navigation. The observed navigation groups are utility_bar, header_desktop, header_mobile, header_ctas, footer_explore, footer_legal, footer_social and sticky_mobile_cta. Inspect each group's records and reuse the existing navigation IDs, route definitions, CTA helpers and gates. Include supported contact details and brand assets, preserving the local fallback on an image load error. Ignore CMS layout, visibility, theme and public-pricing switches where they would change the approved UI or local business rules.

Test in fixtures that a changed demo label reaches every corresponding shell slot, including mobile, while the destination and CTA count stay correct. Test unrelated or unknown menu entries, partial or empty groups, invalid links, failed media and distinct EN/FR labels. Check Home and at least one inner route, menu opening and closing, focus return, active links and the sticky CTA. Verify that consumers share the same Bootstrap request. Run the focused tests and npm run verify.

## 4. Connect Home by section_key

Proceed after Bootstrap passes and browser CORS is confirmed for the environment used for live testing. Fetch home only while Home is active. Use message.page.sections and message.page.seo. Reuse the current HomePage composition and its seven components in this order.

| CMS section_key | React component |
| --- | --- |
| hero | HomeHero |
| modules-section | ModulesSection |
| home-pricing | HomePricingSection |
| security-section | SecuritySection |
| why-section | WhySection |
| about-section | AboutSection |
| final-cta | HomeFinalCta |

Map verified fields for existing headings, body text, CTA labels, supported images and SEO. Use stable nested keys for repeated items. Retain local content when a record is missing, disabled, ambiguous, unpublished or malformed. Ignore extra sections. Preserve the Home pricing display gate, catalog, prices, plan logic and hidden-price SEO behavior. Do not activate modules, change CTA destinations or extend claims based on CMS data. Keep illustrative preview labeling and meaningful localized alt text.

Test with reordered, missing, duplicate and unknown keys, one missing field in an otherwise valid section, wrong-language data and a failed request. Verify the seven approved sections remain in order, the single h1 remains, and loading introduces no duplicate CTA or blank page. Exercise language switching during an in-flight request, navigating away and back, and refocusing the tab. Run the focused tests and npm run verify.

## 5. Verify the publishing workflow on the testing deployment

Use an approved testing deployment with VITE_CMS_API_BASE_URL configured. Record the exact preview origin and deployment identifier. Confirm real browser reads there. Capture the initial approved copy in both languages and a visual baseline. Coordinate with an authorized CMS editor using staging content. For a demo-button label, a Footer field and a Home heading, verify the following sequence.

1. Save a draft and confirm the public API and UI still show the published value.
2. Publish the approved test change. Confirm the public API returns it in the intended language.
3. Return focus to the open page, then check route navigation and reload. Confirm updated shell text on Home and an inner page, Home text in the correct section, and the other language still correct. Record the same deployment identifier before and after.
4. Restore and publish the original content. Verify restoration in the API and the browser. If testing an existing CMS-backed image, repeat with an approved replacement and verify both replacement and restoration.

Check API failure, timeout, broken media and partial responses using browser request blocking or mocked fixtures. Verify both themes, EN/FR, keyboard navigation and mobile menus. Inspect 320, 375, 414, 768, 1024, 1280, 1440 and 1920px for overflow, clipping, wrapping and duplicate CTAs. Compare the restored UI with the baseline. Finish with focused tests and npm run verify. Report passed, failed and blocked cases separately, with evidence for runtime publishing and restoration. Leave production rollout for approval.
