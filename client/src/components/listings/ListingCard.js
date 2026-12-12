import Link from 'next/link';

const KIND_LABEL = { item: 'Thing', service: 'Service' };

export function ListingCard({ listing }) {
  const { id, kind, title, summary, wantedInReturn, city, category, owner, coverPhoto } = listing;
  const meta = [city, owner?.name].filter(Boolean).join(' \u00B7 ');

  return (
    <article className="rounded-card border-line bg-surface hover:shadow-hover has-[:focus-visible]:outline-primary relative flex h-full flex-col overflow-hidden border transition-shadow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
      <div className="bg-surface-sunken aspect-[4/3]">
        {coverPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverPhoto.url}
            alt=""
            width={coverPhoto.width}
            height={coverPhoto.height}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="text-foreground-muted flex size-full items-center justify-center text-sm">
            No photo
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-foreground-muted flex items-center gap-2 text-sm">
          <span className="rounded-control bg-primary-soft text-primary px-2 py-0.5 font-medium">
            {KIND_LABEL[kind] ?? kind}
          </span>
          {category?.name && <span>{category.name}</span>}
        </p>

        <h3 className="mt-3 text-lg font-semibold">
          <Link
            href={`/listings/${id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {title}
          </Link>
        </h3>

        <p className="text-foreground-muted mt-2 line-clamp-3">{summary}</p>

        {wantedInReturn && (
          <p className="mt-3 text-sm">
            <span className="font-medium">Wants:</span> {wantedInReturn}
          </p>
        )}

        {meta && <p className="text-foreground-muted mt-auto pt-4 text-sm">{meta}</p>}
      </div>
    </article>
  );
}
