# Privacy

Passwords, passphrases, PINs, custom characters and separators, base patterns, service names, rules, and analysis inputs stay in browser memory. PassMorph sends no secret values to Cloudflare or any service. The browser contacts Cloudflare to retrieve the static application, bundled worker, and assets.

The app uses Local Storage for the theme and, on configured sites, the optional analytics preference. It has no application cookies, persistent password store, service worker, or application cache. Optional session history holds up to five previous batches on the current page. Clear Results or reload the page to clear it. Copy puts a selected result on the device clipboard, where the operating system and clipboard managers may retain it.

Optional analytics is off until enabled. The parent page sends an allowlisted route and event name to a sandboxed frame. The frame uses a Google tag and has no access to the application's DOM or storage. Google can receive ordinary connection and browser metadata. Disabling the option removes the frame and stops further app events.

The [Privacy page](https://passmorph.hamidshelf.com/privacy/) shows how to inspect Network, cookies, Local Storage, Session Storage, IndexedDB, and Cache Storage in Chrome. Only use throwaway examples when you record or share a DevTools session.

Links in the Security Center go directly to independent operators. PassMorph neither fills their forms nor sends account inputs through the links.
