# VIVAA landing page

A mobile-first React and TypeScript campaign site with a Node lead API, SQLite storage, Tailwind CSS and Framer Motion. The three supplied project illustrations are bundled locally as WebP images at their original dimensions.

## Run locally

Use Node 24.10 or later and npm. Development mode serves the page and lead endpoint on the same origin.

~~~powershell
npm ci
Copy-Item .env.example .env
npm run dev
~~~

Open the local address printed by Vite. On Windows systems that restrict npm PowerShell scripts, use npm.cmd.

## Build and deploy

1. Set VITE_SITE_URL to the public HTTPS origin before building. This generates the canonical and absolute Open Graph image and page URLs.
2. Run npm run build. This type-checks the frontend and creates dist.
3. Deploy dist, server, package.json and the deployment environment to a persistent Node host. Run npm start. The production server uses Node built-ins.
4. Proxy HTTPS traffic to HOST and PORT. Use an encrypted persistent volume for LEAD_DB_PATH, outside the served content tree, with service-account-only access. Back up this database and apply the marketing team's retention policy.
5. Test an enquiry through the public domain and confirm that the team can retrieve it through its authorized internal process. The included service stores leads locally. CRM delivery requires the integration below.

A static host can serve dist if /api/leads is routed to the Node service or an equivalent backend. The frontend displays an error if the endpoint is unavailable.

## Configuration

| Variable | Purpose |
| --- | --- |
| HOST, PORT | Production bind address and port, default 127.0.0.1 and 4173 |
| LEAD_DB_PATH | SQLite file, default .private/leads.sqlite |
| VITE_SITE_URL | Final public origin for search and social metadata |
| VITE_LEAD_API | Browser-accessible lead endpoint, default /api/leads |
| VITE_GTM_ID | Optional marketing-approved GTM container |
| VITE_ALLOW_GCLID | Set true only when Google Ads click-ID collection is permitted |

VITE-prefixed settings are public build-time values. Keep CRM credentials in server-only environment variables. Rebuild after changing frontend settings.

## Lead API and CRM integration

src/leads.ts posts JSON to the configured endpoint. The accepted fields are name, mobile, email, consent, intent, landingUrl, attribution and website (the spam trap, expected to be empty). Attribution supports utm_source, utm_medium, utm_campaign, utm_content, utm_term and optionally gclid. Session storage preserves attribution across reloads. The server supplies project and UTC timestamp and normalizes the phone number.

server/leads.mjs validates requests, limits body size, throttles repeated requests by socket address and stores accepted enquiries transactionally. The same phone and intent within 24 hours produces one lead. Another intent can create a separate record. The response is HTTP 200 with {"accepted":true} after persistence or detection of a previously saved enquiry. Invalid, throttled or unavailable requests receive non-success responses. Behind a reverse proxy, apply per-client rate limiting at the edge and tune the socket-address limit for the proxy topology.

For CRM delivery, consume committed rows from the private leads table in increasing id order. Map the stored fields to CRM fields, use the lead id as an idempotency key, and advance a durable delivery checkpoint only after acknowledgement. Alternatively, point VITE_LEAD_API at a same-origin CRM adapter implementing the documented request and response. The public server exposes no lead-listing route.

The page pushes enquiry_click, brochure_request, callback_request, call_click and lead_submit_success into dataLayer. Configure GA4 and Google Ads tags in the approved GTM container and apply the site's consent settings before enabling it. Conversion events contain the project and intent. User contact fields are excluded.

## Project content and approvals

Edit src/config/project.ts for corporate links, images, the approved brochure URL and confirmed project details. Only populated detail fields appear. The header and footer use the official, unmodified green and orange StepsStone logo.

Awaiting marketing confirmation:

- Project location and address
- Apartment configurations, unit count, floor plans and floor areas
- Pricing and availability
- Confirmed amenities and specifications
- Project status and possession date
- RERA registration particulars
- Official brochure, campaign domain, CRM destination, and project-specific terms URL

Brochure requests currently lead to the enquiry form and receive an availability-qualified confirmation. The courtyard and building details are described as architectural illustrations.

## Sources and design reference

Corporate identity and company introduction came from the [StepsStone website](https://stepsstone.in/). Phone, email and address came from the [contact page](https://stepsstone.in/contact-us). Consent links use the [official privacy policy](https://stepsstone.in/privacy-policy).

The [Radiance Eternity reference](https://radiancedevelopers.com/radianceeternity/) uses large serif headings, early enquiry capture, project information, gallery and closing conversion prompts. The VIVAA implementation uses its own typography, colors, layouts and supplied renders, with one shared enquiry form.

## Verification

The production build was exercised in Edge at 360, 390, 768, 1024, 1440 and 1920 pixels. Desktop and mobile screenshots were inspected. The browser checks covered horizontal overflow, navigation, enquiry focus, invalid and valid inputs, brochure confirmation, gallery controls, mobile actions, session attribution and duplicate handling against an isolated database.
