export function plain(value) {
  return typeof value === "string" && value.trim() && !/[<>]|\{\{|\$t\(/.test(value)
    ? value.trim()
    : undefined;
}

function unique(items, matches) {
  const found = Array.isArray(items) ? items.filter((item) => item && matches(item)) : [];
  return found.length === 1 ? found[0] : undefined;
}

/** Only these two editorial templates may interpolate local catalog values. */
const moduleTokens = {
  intro: ["solo", "start", "business", "professional"],
  extraModule: ["amount"],
};

function moduleTemplate(value, tokens) {
  if (typeof value !== "string") return undefined;
  const remainder = tokens.reduce((text, token) => text.replaceAll("{{" + token + "}}", ""), value);
  if (!value.trim() || /[{}<>]|\$t\(/.test(remainder)) return undefined;
  return value.trim();
}

export function cmsText(copy, key, options) {
  const text = copy?.get(key);
  if (!text?.includes("{{")) return text;
  if (
    !options ||
    Array.from(text.matchAll(/\{\{(\w+)\}\}/g)).some(([, token]) => options[token] == null)
  )
    return undefined;
  return text.replace(/\{\{(\w+)\}\}/g, (_, token) => String(options[token]));
}

export function navLabel(cms, group, target, key) {
  const entry = unique(
    cms?.navigation?.[group],
    (item) =>
      item.target_url === target &&
      item.link_type === "Internal Route" &&
      typeof item.nav_key === "string" &&
      item.nav_key &&
      (!key || item.nav_key === key),
  );
  return plain(entry?.label);
}

export function shellDemoLabel(cms, sticky = false) {
  return (
    (sticky && navLabel(cms, "sticky_mobile_cta", "/demo")) || navLabel(cms, "header_ctas", "/demo")
  );
}

export function contactFields(shell, site) {
  const email = plain(shell?.support_email);
  const phone = plain(shell?.primary_phone);
  return {
    email:
      email && /^[^\s@?&#:]+@[^\s@?&#:]+\.[^\s@?&#:]+$/.test(email) ? email : site.contact.email,
    phone: phone && /^\+?[\d ()-]+$/.test(phone) && /\d/.test(phone) ? phone : site.contact.phone,
    address: plain(shell?.office_address) ?? site.address,
  };
}

const homeTypes = {
  hero: "home_hero",
  "modules-section": "modules_grid",
  "security-section": "security_section",
  "why-section": "why_section",
  "about-section": "about_section",
  "final-cta": "home_final_cta",
};

export function homeSection(page, key) {
  const section = unique(page?.sections, (item) => item.section_key === key);
  return section?.is_enabled === true && section.component_type === homeTypes[key]
    ? section
    : undefined;
}

// Each action has one approved internal route. Treat an unexpected destination as a missing action.
export function approvedAction(action, route) {
  return action?.url === route ? { url: action.url, label: plain(action.label) } : { url: route };
}

/** Map editorial wording. Commercial values and visibility remain controlled locally. */
export function homeCopy(message) {
  const labels = new Map();
  if (!message) return labels;
  const { page, lang } = message;
  function put(key, value) {
    const label = plain(value);
    if (label) labels.set(key, label);
  }
  const definitions = {
    hero: "hero",
    "modules-section": "modules",
    "security-section": "security",
    "why-section": "why",
    "about-section": "about",
    "final-cta": "final",
  };
  for (const [key, prefix] of Object.entries(definitions)) {
    const section = homeSection(page, key);
    if (!section) continue;
    const set = (slot, value) => put("home:" + prefix + "." + slot, value);
    const content = section.content?.[lang];
    if (key === "modules-section") {
      for (const [slot, tokens] of Object.entries(moduleTokens)) {
        const template = moduleTemplate(content?.[slot], tokens);
        if (template) labels.set("home:modules." + slot, template);
      }
    }
    set("title", key === "hero" ? (plain(section.heading) ?? page.title) : section.heading);
    if (key === "hero") {
      set("eyebrow", section.eyebrow);
      set("subtitle", plain(section.subheading) ?? page.subtitle);
      put("home:composition.address", section.content?.workspace_domain);
      set("reassurance", section.content?.["supporting_intro_" + lang]);
      if (section.primary_cta?.url === "/configure")
        set("simulatePrice", section.primary_cta.label);
      if (section.secondary_cta?.url === "/contact")
        put("common:cta.talkToExpert", section.secondary_cta.label);
      for (const [id, label] of Object.entries(section.content?.["tiles_" + lang] ?? {}))
        put("home:heroTiles." + id, label);
    }
    if (key === "final-cta") {
      set("body", section.subheading);
      put("common:cta.bookDemo", approvedAction(section.primary_cta, "/demo").label);
      put("common:cta.signUp", approvedAction(section.secondary_cta, "/sign-up").label);
    }
    if (key === "about-section") {
      set("p1", plain(content?.p1) ?? section.subheading);
      for (let index = 0; index < 3; index++) set("taglines." + index, content?.taglines?.[index]);
      for (const id of ["p2a", "p2b", "p3"]) set(id, content?.[id]);
    }
    for (const group of ["families", "names", "benefits", "items"]) {
      for (const [id, value] of Object.entries(content?.[group] ?? {})) {
        if (
          key === "why-section" &&
          !["prices", "africa", "configured", "path", "proximity"].includes(id)
        )
          continue;
        const slot = group + "." + id;
        if (typeof value === "string") set(slot, value);
        else {
          set(slot + ".title", value?.title);
          set(slot + ".text", value?.text);
        }
      }
    }
  }
  // The disclaimer alone is published inside the otherwise disabled pricing section.
  const pricing = unique(page.sections, (item) => item.section_key === "home-pricing");
  if (pricing?.component_type === "home_pricing")
    put("home:pricing.legal", pricing.content?.[lang]?.legal);
  put("home:seo.title", page.seo?.meta_title);
  put("home:seo.description", page.seo?.meta_description);
  return labels;
}

const aboutTypes = {
  "about-header": "page_header",
  "about-story": "story_section",
  "about-answer": "answer_section",
  "about-mission": "mission_section",
  "about-vision": "vision_section",
  "about-closing": "about_closing",
};

function aboutSection(page, key) {
  const section = unique(page?.sections, (item) => item.section_key === key);
  return section?.is_enabled === true && section.component_type === aboutTypes[key]
    ? section
    : undefined;
}

/** The existing contact action is the only approved About destination. */
export function aboutContact(page) {
  return approvedAction(aboutSection(page, "about-closing")?.primary_cta, "/contact");
}

/** Map the fixed About slots; CMS layout, HTML and theme settings are never rendered. */
export function aboutCopy(message) {
  const labels = new Map();
  if (!message?.page || !["en", "fr"].includes(message.lang)) return labels;
  const { page, lang } = message;
  const put = (key, value) => {
    const label = plain(value);
    if (label) labels.set(key, label);
  };
  const header = aboutSection(page, "about-header");
  if (header) {
    put("about:header.title", plain(page.title) ?? header.heading);
    put("about:header.lead", plain(page.subtitle) ?? header.subheading);
  }
  for (const [prefix, fields] of [
    ["story", ["p1", "p2", "pull", "p3", "question", "p4"]],
    ["answer", ["p1", "p2", "p3", "philosophy"]],
    ["mission", ["statement", "p1", "p2", "p3"]],
    ["vision", ["statement", "p1", "p2", "p3", "pull"]],
  ]) {
    const section = aboutSection(page, "about-" + prefix);
    if (!section) continue;
    const content = section.content?.[lang];
    put("about:" + prefix + ".title", plain(section.heading) ?? content?.title);
    for (const field of fields) put("about:" + prefix + "." + field, content?.[field]);
    if (prefix === "answer" && Array.isArray(content?.triad) && content.triad.length === 3) {
      const triad = content.triad.map(plain);
      if (triad.every(Boolean)) labels.set("about:answer.triad", triad);
    }
  }
  const closing = aboutSection(page, "about-closing");
  if (closing) {
    put("about:closing.signature", plain(closing.heading) ?? closing.content?.[lang]?.signature);
    put("about:closing.ariaLabel", closing.content?.[lang]?.ariaLabel);
    put("common:cta.contactNeliasTeam", aboutContact(page).label);
  }
  // Reuse Seo's existing namespace so unavailable metadata retains the approved fallback.
  put("seo:about.title", page.seo?.meta_title);
  put("seo:about.description", page.seo?.meta_description);
  return labels;
}
