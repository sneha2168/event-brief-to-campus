/** Shown by Suspense while a lazily loaded page is downloading. */
export function PageLoader() {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center gap-3 text-muted-foreground">
      <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      Loading page…
    </div>
  );
}
