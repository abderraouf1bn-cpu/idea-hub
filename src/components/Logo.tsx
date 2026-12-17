import Link from "next/link";
import Image from "next/image";
import { Ga_Maamli } from "next/font/google";

const brandFont = Ga_Maamli({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export default function Logo() {
  const name = "IdeaHub";

  return (
    <Link href="/" aria-label="IdeaHub home" className="logo flex items-center gap-2">
      <span className="logo-mark relative block h-11 w-11 overflow-hidden rounded-xl bg-[#ffffff] shadow-sm ring-1 ring-slate-200">
        <Image
          src="/logo.png"
          alt=""
          width={128}
          height={128}
          priority
          className="absolute left-1/2 top-1/2 h-auto w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2"
        />
      </span>

      <span className={`${brandFont.className} text-3xl leading-none`} aria-hidden="true">
        {name.split("").map((ch, i) => (
          <span
            key={i}
            className={`logo-letter inline-block ${i < 4 ? "text-gray-900" : "text-[#4a96d2]"}`}
            style={{ animationDelay: `${0.55 + i * 0.07}s` }}
          >
            {ch}
          </span>
        ))}
      </span>
    </Link>
  );
}
