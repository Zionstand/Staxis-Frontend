// Client names kept as text (decision: Brandfetch can't resolve most of these
// local orgs). The reference duplicates the track twice so the -50% keyframe
// loops seamlessly; the second copy is aria-hidden.
const CLIENTS = [
  "EHD Group",
  "CAPRO International",
  "Investment One",
  "Oyo State MoEST",
  "First World Communities",
  "Fresh Youth MK",
  "Armeco Engineering",
  "Wholesale Beauty Hub",
  "RCCG Solid Rock",
  "Canadian Companion",
  "Continental Oil and Gas",
  "The Liberty Assembly",
];

function Track({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee-track" aria-hidden={hidden || undefined}>
      {CLIENTS.map((c) => (
        <div className="logo-item" key={c}>
          {c}
        </div>
      ))}
    </div>
  );
}

export function LogoMarquee() {
  return (
    <section className="logos" id="stories">
      <div className="mk-container logos-label">
        Trusted by teams across Nigeria
      </div>
      <div className="marquee">
        <Track />
        <Track hidden />
      </div>
    </section>
  );
}
