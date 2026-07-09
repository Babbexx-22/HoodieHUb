type Props = { className?: string; glow?: boolean };

/**
 * The actual $HOODIE mascot artwork, supplied directly by the project.
 * File lives at public/hoodie-logo.jpeg — swap that file to update the
 * mascot everywhere it's used across the site.
 */
export default function HoodieIcon({ className = "", glow = false }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/hoodie-logo.jpeg"
      alt="$HOODIE mascot"
      className={`object-cover rounded-2xl ${className}`}
      style={glow ? { filter: "drop-shadow(0 0 22px rgba(217,119,6,0.5))" } : undefined}
    />
  );
}
