/** Runs before first paint on hard navigations; inert on the client.
 *  See node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
