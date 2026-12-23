import { readFileSync } from "node:fs";

export function locale(language, namespace) {
  return JSON.parse(
    readFileSync(
      new URL(`../../src/i18n/locales/${language}/${namespace}.json`, import.meta.url),
      "utf8",
    ),
  );
}

/** Isolated fixtures use approved translations; never write CMS records. */
export function aboutFixture(lang) {
  const copy = locale(lang, "about");
  const section = (key, type, heading, content = {}) => ({
    section_key: "about-" + key,
    component_type: type,
    is_enabled: true,
    heading,
    content: { [lang]: content },
  });
  return {
    lang,
    page: {
      page_key: "about",
      route_path: "/about",
      status: "Published",
      is_live_published: true,
      title: copy.header.title,
      subtitle: copy.header.lead,
      seo: {
        meta_title: locale(lang, "seo").about.title,
        meta_description: locale(lang, "seo").about.description,
      },
      sections: [
        section("header", "page_header", copy.header.title),
        section("story", "story_section", copy.story.title, copy.story),
        section("answer", "answer_section", copy.answer.title, copy.answer),
        section("mission", "mission_section", copy.mission.title, copy.mission),
        section("vision", "vision_section", copy.vision.title, copy.vision),
        {
          ...section("closing", "about_closing", copy.closing.signature, copy.closing),
          primary_cta: { label: locale(lang, "common").cta.contactNeliasTeam, url: "/contact" },
        },
      ],
    },
  };
}
