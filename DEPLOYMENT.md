# Deployment

PassMorph uses Cloudflare Workers Static Assets. The public production address is `https://passmorph.hamidshelf.com`. The separate `passmorph-preview` Worker uses the account's workers.dev subdomain and includes robots exclusion and a noindex directive. No Worker application code, storage binding, new domain purchase, or paid product is needed.

## Configure GitHub

Create `preview` and `production` GitHub environments. Set `CLOUDFLARE_ACCOUNT_ID` and a least-privilege `CLOUDFLARE_API_TOKEN` as environment secrets. Scope Worker write permissions to the selected account. Production also needs permission to attach the custom hostname to the `hamidshelf.com` zone. Never commit credentials.

Set `PASSMORPH_PREVIEW_URL` on the preview environment to the complete HTTPS workers.dev URL. Run **Deploy to Cloudflare Workers** manually, select the feature branch, and choose **preview**. The production job accepts only `main`; a push or approved merge to that branch validates, builds, deploys, and performs the HTTPS smoke check.

For a local build, follow `.env.example`. A manual preview deploy uses `PASSMORPH_PREVIEW=1 npm run build` followed by `npx wrangler deploy --env preview` in an authenticated shell. Production uses `npm run build` and `npx wrangler deploy` from approved `main`.

## Google Search Console

1. Add an HTTPS URL-prefix property for `https://passmorph.hamidshelf.com/`.
2. Choose **HTML tag**, copy the value of its `content` attribute, and set the production GitHub environment variable `VITE_GOOGLE_SITE_VERIFICATION` to that value.
3. Deploy production. Confirm the `google-site-verification` meta element is present on the homepage and click **Verify** in Search Console.
4. Submit `sitemap.xml` under **Sitemaps**. DNS TXT verification is an alternative if managing a domain property. Follow the token and hostname shown by Search Console.

## Optional GA4

1. In GA4, create a web data stream for production. Disable Enhanced Measurement in the stream to limit collection to the explicitly defined events. Leave Google signals, user-provided data collection, and ads personalization off for this stream.
2. Set its public measurement identifier as the production environment variable `VITE_GA_MEASUREMENT_ID`. Leave it blank on deployments where analytics should be unavailable.
3. Deploy and enable **Optional analytics** in the site footer. Generate a test result or run a test analysis. Review events in GA Realtime and check Network for requests from the sandboxed frame.
4. Expected application events are `page_view`, `generate_password`, `generate_pin`, `generate_passphrase`, `transform_pattern`, and `analyze_password`. Their application-provided fields are the fixed event name and canonical path on the current host. The analytics tag does not run in the form page.

Use the environment variables for the single analytics integration. Avoid dashboard-level script injection or another tag. Verify behavior after deployment using the [Privacy page](https://passmorph.hamidshelf.com/privacy/).
