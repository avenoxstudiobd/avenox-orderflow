export function BrandLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M16 3L28 9.8V22.2L16 29L4 22.2V9.8L16 3Z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter" />
      <path d="M4.6 10.1L16 16.5V28.4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      <path d="M16 16.5L22.6 12.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      <path d="M18.4 11.2L24.2 11.6L21.9 17.1L20.5 13.8L18.4 11.2Z" fill="currentColor" />
    </svg>
  );
}
