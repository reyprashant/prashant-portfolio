/**
 * DirectContact: personal and work email, social profiles as logos, and
 * location. Phone appears only when configured.
 */
import { SocialLinks } from "@/components/ui/SocialLinks";
import { TextLink } from "@/components/ui/TextLink";
import { getContent } from "@/lib/cms/content";

export async function DirectContact() {
  const { site, contact } = await getContent();
  const directContact = contact.direct;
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
    label: directContact.labels.social,
    value: <SocialLinks profiles={site.social} tone="light" className="pt-1" />,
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
