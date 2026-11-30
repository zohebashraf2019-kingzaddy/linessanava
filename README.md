# Nava Aesthetics LLC — Website

Static website for **Nava Aesthetics LLC** (Linessa Nava, Advanced Esthetician) · 1750 Locust Street, Suite B, Reno, NV 89502 · (775) 600-3994 · [@linessa_nava](https://www.instagram.com/linessa_nava/)

Built by Nexora Digital.

## Pages
| Page | File |
|---|---|
| Home (hero video, specialties, featured pricing, Face Reality, reels, gift card event, review, hours/map) | `index.html` |
| Service menu — 31 services, 6 category filters, deposits, Book Now | `services.html` |
| About the owner | `about.html` |
| Portfolio gallery with filters + lightbox, treatment videos | `portfolio.html` |
| Contact form, FAQ, hours, map | `contact.html` |

## Booking
All **Book Now** buttons go to GlossGenius (booking, deposits and payments stay there).
The current link is the Instagram bio link; to change it, search-and-replace the
`linessanava.glossgenius.com/?utm_source=ig…` URL across the HTML files.

## Contact form
`api/contact.js` is a Vercel serverless function that emails messages via [Resend](https://resend.com).
Set these in Vercel → Settings → Environment Variables:
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL` (owner's inbox)
- `CONTACT_FROM_EMAIL` (optional, verified sender on the client's domain)

If it isn't configured, the form tells visitors to text or call instead.

## Deploy
Import the repo in Vercel (Framework preset: **Other**, no build command, output = root).

## To confirm with the owner before launch
- Green Sea Peel description, Fall Skin Reset seasonal availability and the $25 dermaplane add-on
- Gift card purchase link (currently the main booking link) and the Cyber Monday banner (auto-hides after Dec 1, 2026 12:00 AM PT)
- Owner email for the contact form, permission to use the photos and videos
- Final domain → add canonical URLs and `sitemap.xml`
