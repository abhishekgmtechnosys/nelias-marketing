import test from "node:test";
import assert from "node:assert/strict";
import { cmsUrl, mediaUrl, fetchCms, createCmsRequests } from "../src/lib/cms/client.js";
import {
  homeCopy,
  contactFields,
  shellDemoLabel,
  navLabel,
  cmsText,
  aboutCopy,
  aboutContact,
} from "../src/lib/cms/content.js";
import { aboutFixture, locale } from "./fixtures/about-cms.mjs";

const base = "https://cms.example/gateway/";
const page = { page_key: "home", status: "Published", is_live_published: true, sections: [] };
const message = { lang: "fr", page };
const fetchMessage = (payload) => async () => Response.json({ message: payload });

test("About maps all 31 approved keys in each language, including three triad lines", async () => {
  for (const lang of ["en", "fr"]) {
    const fixture = aboutFixture(lang);
    const fetched = await fetchCms("page", lang, {
      base,
      params: { slug: "/about" },
      fetcher: async (url) => {
        assert.equal(url.href, base + "page?slug=%2Fabout&lang=" + lang);
        return Response.json({ message: fixture });
      },
    });
    const expected = new Map();
    for (const [group, fields] of Object.entries(locale(lang, "about")))
      for (const [key, value] of Object.entries(fields))
        expected.set(`about:${group}.${key}`, value);
    expected.set("common:cta.contactNeliasTeam", locale(lang, "common").cta.contactNeliasTeam);
    expected.set("seo:about.title", locale(lang, "seo").about.title);
    expected.set("seo:about.description", locale(lang, "seo").about.description);
    assert.equal(expected.size, 31);
    assert.deepEqual(aboutCopy(fetched), expected);
    assert.equal(aboutContact(fetched.page).url, "/contact");
  }
});

test("About rejects wrong page identities, incomplete envelopes and unsafe base URLs", async () => {
  for (const badBase of ["broken", "http://cms.example", "https://user:password@cms.example"])
    assert.equal(cmsUrl("page", "en", { slug: "/about" }, badBase), null);
  for (const slug of [undefined, "//evil.example", "/about?lang=fr"])
    assert.equal(cmsUrl("page", "en", { slug }, base), null);
  const fixture = aboutFixture("en");
  for (const override of [
    { page_key: "home" },
    { route_path: "/other" },
    { route_path: undefined },
    { sections: null },
    { status: "Draft" },
    { is_live_published: false },
  ]) {
    await assert.rejects(
      fetchCms("page", "en", {
        base,
        params: { slug: "/about" },
        fetcher: fetchMessage({ ...fixture, page: { ...fixture.page, ...override } }),
      }),
    );
  }
  for (const payload of [null, {}, { ...fixture, lang: "fr" }])
    await assert.rejects(
      fetchCms("page", "en", { base, params: { slug: "/about" }, fetcher: fetchMessage(payload) }),
    );
});

test("About missing, duplicated, disabled or malformed slots fall back without altering structure", () => {
  assert.equal(aboutCopy(null).size, 0);
  assert.equal(aboutCopy({ page: {}, lang: "en" }).size, 0);
  for (const mutation of [
    (s) => {
      s.is_enabled = false;
    },
    (s) => {
      s.component_type = "unknown";
    },
  ]) {
    const fixture = aboutFixture("en");
    mutation(fixture.page.sections[1]);
    assert.equal(aboutCopy(fixture).has("about:story.question"), false);
  }
  const fixture = aboutFixture("en");
  fixture.page.sections.push({ ...fixture.page.sections[1], is_enabled: false });
  assert.equal(aboutCopy(fixture).has("about:story.title"), false);
  for (const invalid of [
    null,
    {},
    [],
    ["a"],
    ["a", "b", "c", "d"],
    ["a", "", "c"],
    ["a", "<b>x</b>", "c"],
  ]) {
    const f = aboutFixture("en");
    f.page.sections[2].content.en.triad = invalid;
    assert.equal(aboutCopy(f).has("about:answer.triad"), false);
    assert.equal(aboutCopy(f).has("about:answer.p1"), true);
  }
  for (const invalid of [null, {}, "", "<script>x</script>", "{{unsafe}}", "$t(other)"]) {
    const f = aboutFixture("en");
    f.page.sections[1].content.en.question = invalid;
    assert.equal(aboutCopy(f).has("about:story.question"), false);
  }
  for (const url of [
    "javascript:alert(1)",
    "//evil.example",
    "https://nelias.app/contact",
    "/sign-up",
    null,
  ]) {
    const f = aboutFixture("en");
    f.page.sections[5].primary_cta.url = url;
    assert.deepEqual(aboutContact(f.page), { url: "/contact" });
    assert.equal(aboutCopy(f).has("common:cta.contactNeliasTeam"), false);
  }
});

test("requests isolate slugs and languages, coalesce active reads and refresh after settlement", async () => {
  const calls = [];
  const acquire = createCmsRequests(
    (resource, lang, { params }) =>
      new Promise((resolve) => calls.push({ resource, lang, params, resolve })),
  );
  const en = acquire("page", "en", { slug: "/about" });
  const same = acquire("page", "en-US", { slug: "/about" });
  const fr = acquire("page", "fr", { slug: "/about" });
  const other = acquire("page", "en", { slug: "/other" });
  const home = acquire("home", "en");
  assert.equal(en.promise, same.promise);
  assert.equal(calls.length, 4);
  for (const call of calls) call.resolve(call.lang + (call.params.slug ?? "/"));
  assert.deepEqual(await Promise.all([en.promise, fr.promise, other.promise, home.promise]), [
    "en/about",
    "fr/about",
    "en/other",
    "en/",
  ]);
  for (const request of [en, same, fr, other, home]) request.release();
  const next = acquire("page", "en", { slug: "/about" });
  assert.equal(calls.length, 5);
  calls[4].resolve("updated");
  assert.equal(await next.promise, "updated");
  next.release();
});

test("public reads preserve the prefix, locale and fetch options", async () => {
  assert.equal(cmsUrl("home", "en", {}, ""), null);
  assert.equal(await fetchCms("home", "en", { base: "" }), null);
  assert.equal(
    mediaUrl({ asset_key: "a&b", source_mode: "Uploaded File" }, "fr-CA", "1", base),
    "https://cms.example/gateway/media?asset_key=a%26b&v=1&lang=fr",
  );
  assert.equal(mediaUrl({ url: "/files/logo.png" }, "en"), undefined);
  const result = await fetchCms("home", "fr-CA", {
    base,
    fetcher: async (url, options) => {
      assert.equal(url.href, base + "page?slug=%2F&lang=fr");
      assert.equal(options.credentials, "omit");
      assert.equal(options.cache, "no-store");
      return Response.json({ message });
    },
  });
  assert.deepEqual(result, message);
});

test("rejects drafts, malformed envelopes, wrong languages, invalid JSON and HTTP failures", async () => {
  for (const payload of [
    null,
    { lang: "en", page },
    { lang: "fr" },
    { ...message, page: { ...page, status: "Draft" } },
    { ...message, page: { ...page, is_live_published: false } },
  ]) {
    await assert.rejects(fetchCms("home", "fr", { base, fetcher: fetchMessage(payload) }));
  }
  for (const response of [new Response(""), new Response(null, { status: 500 })]) {
    await assert.rejects(fetchCms("bootstrap", "fr", { base, fetcher: async () => response }));
  }
});

test("shared reads survive one release, abort after the last release and time out", async () => {
  const signals = [];
  const acquire = createCmsRequests((_resource, _lang, { signal }) => {
    signals.push(signal);
    return new Promise((_resolve, reject) =>
      signal.addEventListener("abort", () => reject(Error("aborted"))),
    );
  }, 20);
  const a = acquire("home", "fr");
  const b = acquire("home", "fr-CA");
  assert.equal(a.promise, b.promise);
  a.release();
  await Promise.resolve();
  assert.equal(signals[0].aborted, false);
  b.release();
  await assert.rejects(b.promise);
  const c = acquire("home", "en");
  await assert.rejects(c.promise);
});

test("maps only uniquely matched enabled sections and retains individual fallback slots", () => {
  const hero = {
    section_key: "hero",
    component_type: "home_hero",
    heading: "Published heading",
    is_enabled: true,
    subheading: " ",
  };
  const why = {
    section_key: "why-section",
    component_type: "why_section",
    heading: "Why",
    is_enabled: true,
  };
  const read = (sections) => homeCopy({ ...message, page: { ...page, sections } });
  const copy = read([why, { ...hero, section_key: "unknown" }, hero]);
  assert.equal(copy.get("home:hero.title"), hero.heading);
  assert.equal(copy.has("home:hero.subtitle"), false);
  assert.deepEqual(read([hero, why]), copy);
  assert.equal(read([hero, hero]).size, 0);
  assert.equal(read([{ ...hero, is_enabled: false }]).size, 0);
});

test("published hero fields take precedence and fall back to the page introduction", () => {
  const hero = {
    section_key: "hero",
    component_type: "home_hero",
    is_enabled: true,
    heading: "Old",
    subheading: "Detail",
  };
  const pageIntro = { ...page, title: "New", subtitle: "New detail", sections: [hero] };
  const copy = homeCopy({ ...message, page: pageIntro });
  assert.equal(copy.get("home:hero.title"), "Old");
  assert.equal(copy.get("home:hero.subtitle"), "Detail");
  const fallback = homeCopy({
    ...message,
    page: { ...pageIntro, sections: [{ ...hero, heading: " ", subheading: null }] },
  });
  assert.equal(fallback.get("home:hero.title"), "New");
  assert.equal(fallback.get("home:hero.subtitle"), "New detail");
});

test("all shell demo slots use the published demo label and reject unrelated destinations", () => {
  const demo = {
    nav_key: "demo",
    link_type: "Internal Route",
    target_url: "/demo",
    label: "Updated demo",
  };
  const cms = {
    navigation: { header_ctas: [demo], sticky_mobile_cta: [{ ...demo, target_url: "/configure" }] },
  };
  assert.equal(shellDemoLabel(cms, true), demo.label);
  assert.equal(shellDemoLabel(cms), demo.label);
  demo.target_url = "//example.com/demo";
  assert.equal(navLabel(cms, "header_ctas", "/demo"), undefined);
  assert.equal(
    contactFields({ support_email: "a@b.com?cc=x" }, { contact: { email: "fallback" } }).email,
    "fallback",
  );
});

test("maps localized editorial fields while preserving gated and commercial content", () => {
  const section = (key, type, content) => ({
    section_key: key,
    component_type: type,
    is_enabled: true,
    content,
  });
  const sections = [
    section("hero", "home_hero", {
      workspace_domain: "qa.example",
      supporting_intro_fr: "Présentation",
    }),
    section("about-section", "about_section", {
      fr: { taglines: ["A", "", "C", "D"], p1: "Introduction", p2b: "Commercial" },
    }),
    section("why-section", "why_section", {
      fr: { items: { path: { title: "Commercial" }, africa: { title: "Édité" } } },
    }),
    section("modules-section", "unknown_component", { fr: { names: { sales: "Wrong section" } } }),
    {
      ...section("home-pricing", "home_pricing", { fr: { legal: "Avis", title: "Forbidden" } }),
      is_enabled: false,
    },
  ];
  const copy = homeCopy({ lang: "fr", page: { ...page, sections } });
  assert.equal(copy.get("home:hero.reassurance"), "Présentation");
  assert.equal(copy.get("home:composition.address"), "qa.example");
  assert.equal(copy.get("home:about.p1"), "Introduction");
  assert.equal(copy.get("home:about.taglines.2"), "C");
  assert.equal(copy.get("home:why.items.africa.title"), "Édité");
  assert.equal(copy.get("home:about.p2b"), "Commercial");
  assert.equal(copy.get("home:why.items.path.title"), "Commercial");
  assert.equal(copy.get("home:pricing.legal"), "Avis");
  for (const key of [
    "pricing.title",
    "about.taglines.1",
    "about.taglines.3",
    "modules.names.sales",
    "why.items.payment.title",
  ]) {
    assert.equal(copy.has("home:" + key), false);
  }
});

test("CMS module templates use only catalog values approved for each slot", () => {
  const copyFor = (intro, extraModule) =>
    homeCopy({
      lang: "en",
      page: {
        sections: [
          {
            section_key: "modules-section",
            component_type: "modules_grid",
            is_enabled: true,
            content: { en: { intro, extraModule } },
          },
        ],
      },
    });
  const copy = copyFor("{{solo}} / {{start}} / {{business}} / {{professional}}", "Cost {{amount}}");
  assert.equal(
    cmsText(copy, "home:modules.intro", { solo: 1, start: 2, business: 3, professional: 4 }),
    "1 / 2 / 3 / 4",
  );
  assert.equal(
    cmsText(copy, "home:modules.extraModule", { amount: "1 234 FCFA" }),
    "Cost 1 234 FCFA",
  );
  assert.equal(cmsText(copy, "home:modules.intro", {}), undefined);
  for (const invalid of [
    "{{amount}}",
    "{{constructor}}",
    "{{start}",
    "<b>{{solo}}</b>",
    "$t(other)",
  ]) {
    assert.equal(copyFor(invalid, "{{start}}").size, 0);
  }
});
