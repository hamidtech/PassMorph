const resources = [
  { name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/',
    summary: 'Search for data breaches associated with your email address.',
    request: 'Enter an email address on the provider’s site. Account alerts can require verification.' },
  { name: 'Mozilla Monitor', url: 'https://monitor.mozilla.org/',
    summary: 'Check whether your email address appears in known data breaches.',
    request: 'Enter your email address. Monitoring and other account features may require a Mozilla account.' },
  { name: 'Google Password Checkup', url: 'https://passwords.google.com/checkup',
    summary: 'Review saved Google Password Manager entries for compromised, reused, or weak passwords.',
    request: 'Google may ask you to sign in or verify your identity to check entries already saved with Google.' },
  { name: 'Leakfa', url: 'https://leakfa.com/',
    summary: 'Check an email address or phone number against the service’s collection of Iranian breach data.',
    request: 'The Persian-language site accepts an email address or an Iranian phone number.' },
] as const

export function SecurityCenter() {
  return <section className="workspace" aria-label="Independent breach resources">
    <div className="notice">
      <strong>Independent services</strong>
      <span>Each link opens the provider’s site in a new tab. PassMorph sends no account details or form values.</span>
    </div>
    <div className="resource-grid">
      {resources.map(({ name, url, summary, request }) => <article className="information-card" key={name}>
        <h2>{name}</h2><p>{summary}</p><p>{request}</p>
        <a className="secondary-button" href={url} target="_blank" rel="noopener noreferrer">Open {name} ↗</a>
      </article>)}
    </div>
  </section>
}

export function PrivacyPage() {
  return <article className="workspace information-card privacy-guide">
    <h2>Where your data goes</h2>
    <p>PassMorph generates passwords with Web Crypto and analyzes them in your browser. Inputs, generated results, and optional history stay in active page memory. The theme and optional analytics preference are the only settings PassMorph saves. Copying writes only to your device clipboard when you click Copy.</p>
    <h2>Verify in Chrome DevTools</h2>
    <ol>
      <li>Open this site in Chrome. Use <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>I</kbd> on Windows or Linux, <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>I</kbd> on Mac, or open <strong>More tools → Developer tools</strong> from the Chrome menu.</li>
      <li>Open <strong>Network</strong>, turn on <strong>Preserve log</strong>, and reload. The initial requests load the HTML, JavaScript, styles, icons, and other static assets from this site.</li>
      <li>Pick a recognizable throwaway test phrase. Try the Generator, Pattern Lab, and Analyzer, then click a copy button. The first analysis may load a local worker script and its dictionary. The <strong>Fetch/XHR</strong> filter isolates common API-style requests. Switch back to <strong>All</strong> to also check script, beacon, image, and document requests.</li>
      <li>Select any request and inspect <strong>Headers</strong> for its URL and query string, and <strong>Payload</strong> for values it sends. Search the log for your throwaway phrase. You should find no secret values, base patterns, service names, generated results, or clipboard contents.</li>
      <li>Open <strong>Application → Storage</strong>. Expand <strong>Local Storage</strong>, <strong>Session Storage</strong>, <strong>IndexedDB</strong>, <strong>Cookies</strong>, and <strong>Cache Storage</strong> for this site. Local Storage can have <code>passmorph-theme</code> and <code>passmorph-analytics</code>. Browser-managed HTTP caching can keep static files. The application puts no passwords or history in these stores.</li>
      <li>Reload the page and confirm that prior results and pattern inputs disappear. In the Network log, unexpected destinations or secret values in the URL or payload warrant investigation.</li>
    </ol>
    <h2>Optional analytics</h2>
    <p>When configured and enabled by you, Google Analytics can receive the page path and a fixed feature event such as <code>generate_password</code>. The tag runs in a sandboxed frame without access to the form or application page. Google can see ordinary connection metadata such as IP address and browser information. Use the footer to change your choice.</p>
    <h2>Project and license</h2>
    <p>Hamid Jamali created PassMorph and released it under Apache 2.0. See the <a href="/NOTICE.txt">attribution notice</a> and <a href="/LICENSE.txt">license</a>.</p>
  </article>
}
