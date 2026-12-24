# VivahaAR - Luxury Invitation & AR Atelier

Local vendor portal for designing, customizing, previewing and sharing wedding, birthday and corporate event invitations.

## Run locally

    npm install
    npm run build
    npm start

Open http://localhost:3000/. The source files and bundled OCR assets are stored in this project. The existing GitHub Pages deployment is not updated automatically.

## Invitation import and OCR

- Select Form Editor or OCR Document in Invitation Studio.
- Choose English, Marathi, Hindi or Gujarati for OCR. Language models run locally in the browser, so uploaded invitation text and images are not sent to a cloud OCR provider.
- Upload up to 12 pages/photos or documents, 15 MB each. JPG, PNG, WebP, PDF and DOCX are supported. PDFs use their text layer when readable, and scanned pages use OCR.
- OCR evaluates multiple page-segmentation and contrast passes. Review the field evidence and detected ceremonies. Correct the recognized text and remap if necessary. Missing or uncertain values are left blank; no dates or names are invented.
- The editable form includes primary event details, bride/groom, host/family names, tradition and additional ceremonies. Ceremony names, dates, time, venue and notes travel with the invitation link. Review every field before publishing.
- Use the published invitation's QR, card export and guest link. The QR length limit still applies to long schedules.

## Verification

    npm test
    npm run test:ocr
    node ocr-check.cjs gujarati-card

The standard suite verifies desktop/mobile navigation, order workflows, invitation creation, guest links, QR scan, PDF export, camera preview and document inputs. The OCR benchmark produces synthetic wedding-card photo-style images with known truth and checks field values across four OCR languages, dark/light designs and multi-page ceremony mapping. Its result is not a guarantee for real photos; test user-owned invitation photos with varied lighting, perspective, fonts and handwriting before client use. Manual review remains required.

## Scope

This is an interactive local/static demo. Workspace records and demo credits are browser-local; there is no real payment processor, authenticated multi-user account database, server-side RSVP tracking or production AR tracking service configured. Guest links encode invitation data; share only with intended guests. A production rollout needs appropriate hosting, persistent authenticated storage, access control and approved integrations.

Existing live site: https://prathameshpatelmumbai.github.io/vivahaar-portal/

## Reference-driven creation flow
Template Gallery → Use Template begins Invitation Details. Invitation Studio opens the published list. The three-step flow supports editable ceremony sections, local OCR, per-template media slots, a browser-local media preview/store, personalised configuration, preview and credit-checked publishing (50 local credits per new invitation). The media stays in IndexedDB on this browser; its link will not carry binaries to other devices without media hosting. Preview/generate voice is explicitly unavailable until Sarvam AI is connected. Add-ons are uncharged quote selections; no custom domain activation. Run npm run test:wizard to verify these routes and workflows.

## Dashboard and QR customization
The dashboard shows dynamic local counts, custom order requests, recent orders and delivered custom orders (with explicitly labeled fictional examples). Creating or marking an order delivered is a local workspace action, not an external submission or payment. QR customization offers primary/secondary gradient colors, initials or a user-uploaded icon, six optional decorative frames, reset and apply. Light QR colors are automatically deepened for contrast; decorative art stays outside a four-module quiet zone. The rendered QR is decoded and checked against the exact link before saving and export. Run npm run test:qr and npm run test:dashboard for the regression suites.

## Custom Invitation Link order brief
Dashboard → Place Link Order opens the full-page reference form. Select a style, tradition and language, import invitation files using multilingual OCR, complete each ceremony and venue, attach reference files/links and choose optional add-ons. Submission saves a structured quote-pending request to My Orders, where the brief and reference files can be reviewed and edited. References are stored locally in IndexedDB and are not included in public invitation links. No remote order is submitted and no payment is collected. Run npm run test:custom-order for the functional test.

## Demo payment checkout
Click Top Up on the dashboard or the credit plus button. Select a credit pack or custom amount, choose Google Pay, PhonePe, SuperPay, other UPI or cards, then simulate payment to add browser-local credits. The displayed currency conversion is illustrative. No gateway is connected, no real payment information is requested, no financial transactions occur, and no provider affiliation is claimed. Run npm run test:payment.

Before publishing any changes, run npm run version:assets to keep browser asset caches synchronized. npm run build also refreshes these versions.

## Custom AR Experience order
Dashboard: Place AR Order opens a dedicated AR brief with Photo AR, Video AR, 3D Model AR and Interactive AR options, Marathi input hints, OCR, ceremony sections, bride/groom photos, extra photos, marker/card, video, music name or upload, and requested add-ons. The local quote-pending order is editable with private browser-local reference assets. It does not build, submit externally, charge, or publish an AR experience. Run npm run test:custom-ar.
