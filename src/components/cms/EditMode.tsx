"use client";

/**
 * Edit mode: click any part of the website to edit it in the CMS.
 *
 * Open any page with ?edit=1 (the admin's "Edit on the website" button does
 * this). Until ?edit=0 or "Exit edit mode", every section marked with
 * data-cms-edit="<page>.<block>" gets an Edit button. It opens that block in
 * the CMS page editor (/admin/pages/<page>/#<block>), where Save brings the
 * editor back. The flag lives in sessionStorage, so it ends with the tab.
 *
 * Nothing here is secret: the buttons only link to the admin, which needs a
 * sign-in. Visitors never see edit mode unless they open an ?edit=1 link.
 */
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "pa-edit-mode";
const MARK = "data-cms-edit-button";

/** Plain names for the block ids used in data-cms-edit. */
const LABELS: Record<string, string> = {
  hero: "top of the page",
  stats: "numbers",
  whatIDo: "what I do",
  programmes: "programmes",
  organisations: "organisations",
  communityBand: "community band",
  testimonials: "testimonials",
  zenoxFeature: "Zenox Academy",
  latestPosts: "latest posts",
  chapters: "story",
  timeline: "timeline",
  howIWork: "how I work",
  education: "education and skills",
  bios: "short bios",
  ventures: "current work",
  earlierRoles: "earlier roles",
  currentRoles: "current community roles",
  pastRoles: "past community roles",
  events: "events",
  posts: "blog posts",
  direct: "contact details",
  sections: "privacy text",
  footerCta: "footer",
  notFound: "this page",
  cta: "call to action",
};

function readFlag(): boolean {
  try {
    const param = new URLSearchParams(window.location.search).get("edit");
    if (param === "1") window.sessionStorage.setItem(STORAGE_KEY, "1");
    if (param === "0") window.sessionStorage.removeItem(STORAGE_KEY);
    if (param !== null) {
      // Keep the address clean so it can be shared as is.
      const url = new URL(window.location.href);
      url.searchParams.delete("edit");
      window.history.replaceState(null, "", url.toString());
    }
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function editorUrl(block: string): string {
  const page = block.split(".")[0] ?? "home";
  return `/admin/pages/${page}/#${encodeURIComponent(block)}`;
}

function addButtons(): () => void {
  const added: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>("[data-cms-edit]").forEach((section) => {
    const block = section.dataset.cmsEdit;
    if (!block || section.querySelector(`:scope > [${MARK}]`)) return;
    const name = LABELS[block.split(".")[1] ?? ""] ?? "this section";
    const link = document.createElement("a");
    link.setAttribute(MARK, "");
    link.href = editorUrl(block);
    link.textContent = `Edit ${name}`;
    link.className = "cms-edit-button";
    if (getComputedStyle(section).position === "static") {
      section.style.position = "relative";
      section.dataset.cmsEditPositioned = "1";
    }
    section.classList.add("cms-edit-target");
    section.prepend(link);
    added.push(link);
  });
  return () => {
    added.forEach((link) => link.remove());
    document.querySelectorAll<HTMLElement>(".cms-edit-target").forEach((section) => {
      section.classList.remove("cms-edit-target");
      if (section.dataset.cmsEditPositioned) {
        section.style.position = "";
        delete section.dataset.cmsEditPositioned;
      }
    });
  };
}

export function EditMode() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(readFlag());
  }, [pathname]);

  useEffect(() => {
    if (!active) return;
    // Sections render after navigation; add the buttons once the page has painted.
    let cleanup = () => {};
    const timer = window.setTimeout(() => {
      cleanup = addButtons();
    }, 150);
    return () => {
      window.clearTimeout(timer);
      cleanup();
    };
  }, [active, pathname]);

  if (!active) return null;

  const exit = () => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage blocked: edit mode ends with this page view anyway.
    }
    setActive(false);
  };

  return (
    <div role="region" aria-label="Edit mode" className="cms-edit-bar">
      <span>
        <strong>Edit mode.</strong> Click an orange <em>Edit</em> button to change that
        part of the page.
      </span>
      <a href="/admin/" className="cms-edit-bar-link">
        Open admin
      </a>
      <button type="button" onClick={exit} className="cms-edit-bar-link">
        Exit edit mode
      </button>
    </div>
  );
}
