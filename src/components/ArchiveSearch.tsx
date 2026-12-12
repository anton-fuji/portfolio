type Props = {
  label: string;
  query: string;
  onChange: (value: string) => void;
  count: number;
  total: number;
};

export function matchesQuery(query: string, ...fields: string[]) {
  const haystack = fields.join(" ").normalize("NFKC").toLowerCase();
  return query
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export default function ArchiveSearch({ label, query, onChange, count, total }: Props) {
  return (
    <label className="flex items-center gap-3 border-b border-face/25 py-3 font-mono text-sm text-blush focus-within:border-blush">
      <span aria-hidden="true">$ grep</span>
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={query}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 text-base text-face outline-none placeholder:text-face/55"
      />
      <output className="text-face/70">
        {count} / {total}
      </output>
    </label>
  );
}
