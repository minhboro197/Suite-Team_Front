
export const BRAND = "Aurora";

export const LOGO_SRC = "/logo.png";

export function LogoMark({ className = "h-9 w-9" }) {
  return <img src={LOGO_SRC} alt="" className={className} />;
}

export default function Logo({ className = "", textClass = "text-gray-900" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className={`text-2xl font-extrabold tracking-tight ${textClass}`}>{BRAND}</span>
    </span>
  );
}