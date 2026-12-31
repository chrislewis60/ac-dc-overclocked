export function ErrorPage() {
  return (
    <main className="section" id="main" tabIndex={-1}>
      <h1>Page not found</h1>
      <p>We could not find that page.</p>
      <a className="button" href="/">
        Return to the homepage
      </a>
    </main>
  );
}
