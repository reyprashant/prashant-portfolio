/**
 * DirectContact: personal and work email, LinkedIn, the other social
 * profiles and location. Phone appears only when configured.
 */
import { TextLink } from "@/components/ui/TextLink";
import { directContact } from "@/data/contact";
import { site } from "@/data/site";

export function DirectContact() {
  const rows: Array<{ label: string; value: React.ReactNode }> = [];

  rows.push({
    label: directContact.labels.email,
    value: (
      <TextLink href={`mailto:${site.contact.email}`}>{site.contact.email}</TextLink>
    ),
  });
  rows.push({
    label: directContact.labels.workEmail,
    value: (
      <TextLink href={`mailto:${site.contact.workEmail}`}>
        {site.contact.workEmail}
      </TextLink>
    ),
  });
  if (site.contact.phone) {
    rows.push({
      label: directContact.labels.phone,
      value: (
        <TextLink href={`tel:${site.contact.phone.replace(/\s+/g, "")}`}>
          {site.contact.phone}
        </TextLink>
      ),
    });
  }
  rows.push({
    label: directContact.labels.linkedin,
    value: (
      <TextLink href={site.contact.linkedin} external>
        {site.contact.linkedinLabel}
      </TextLink>
    ),
  });
  rows.push({
    label: directContact.labels.elsewhere,
    value: (
      <span className="flex flex-wrap gap-x-5 gap-y-1">
        {site.social
          .filter((s) => s.label !== "LinkedIn")
          .map((s) => (
            <TextLink key={s.href} href={s.href} external>
              {s.label}
            </TextLink>
          ))}
      </span>
    ),
  });
  rows.push({ label: directContact.labels.location, value: site.location });

  return (
    <div>
      <h2 className="type-h3 text-fg">{directContact.heading}</h2>
      <p className="type-body mt-2 text-fg-muted">{directContact.intro}</p>
      <dl className="mt-8 flex flex-col">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1 border-t border-line py-4 md:grid-cols-[160px_minmax(0,1fr)]"
          >
            <dt className="type-eyebrow pt-1 text-fg-eyebrow">{row.label}</dt>
            <dd className="type-body min-w-0 break-words text-fg">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
