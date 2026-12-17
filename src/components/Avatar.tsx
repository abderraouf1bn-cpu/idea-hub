type Props = { name: string; url: string | null; size?: number };

export default function Avatar({ name, url, size = 36 }: Props) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="rounded-full border border-gray-200 object-cover"
      />
    );
  }

  return (
    <span
      aria-label={name}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className="grid place-items-center rounded-full bg-blue-100 font-bold text-blue-700"
    >
      {initials || "?"}
    </span>
  );
}
