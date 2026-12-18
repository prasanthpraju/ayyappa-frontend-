# Sri Ayyappa Kshetram — Navigation, Bilingual Tamil/English & Devotional UI Upgrade

This upgrade resolves the crowded header overlap with an elegant 5-tab dropdown navigation bar, adds complete English and Tamil (`தமிழ்`) language switching across every page and workflow, introduces a once-per-session devotional welcome popup on the Home screen, restores crisp visibility to all temple hero photographs, and replaces all generic sparkle/AI icons with authentic Hindu temple devotional motifs across mobile, tablet, and desktop devices.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following product and visual decisions were confirmed during clarification and govern this implementation. Please review and approve to begin building.

- **Confirmed Decision 1 — Navigation Architecture**: Replace the 11 cramped top-level links with **5 clean main navigation tabs** featuring smooth dropdown submenus (**Home**, **Temple** ▾, **Sevas** ▾, **Festivals** ▾, **Contact**), plus a compact **EN | தமிழ்** switcher and **Book Pooja** action so nothing ever clips or overlaps on any screen width.
- **Confirmed Decision 2 — Home Welcome Popup**: Display the devotional **Sri Ayyappa Kshetram Welcome Modal** automatically **once per browsing session** upon opening the Home screen, offering prominent **Donate Now**, **Book Pooja**, and **Continue to Website** actions (plus quick reopen anytime via the devotee portal button).
- **Confirmed Decision 3 — Background Photography & Devotional Visual Language**: Render all hero backgrounds as crisp, clearly visible temple photographs using `no-referrer` image elements paired with a soft, balanced contrast scrim—never heavy opaque maroon blocks—and unify the entire site with **Nilavilakku brass oil lamp dividers**, sacred lotus/kalasam/bell SVG motifs, and zero sparkle/AI icons anywhere.
- **Bilingual Persistence Default**: Default to **English (`en`)** on initial visit, persist the user's choice (`EN` / `தமிழ்`) locally across page refreshes, and update `<html lang>` and Tamil typography (`Noto Serif Tamil` + `Noto Sans Tamil`) automatically when switched.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms the Sri Ayyappa Kshetram portal into a serene, fully responsive, bilingual (English & Tamil) temple experience with spacious dropdown navigation, clear sanctum photography, an arrival welcome modal on Home, and devotional South Indian Kerala-temple iconography throughout all 12 pages.
- **Target Audience / Persona**: Devotees, families, and Sabarimala pilgrims in K.K. Nagar, Chennai and worldwide—including both English-reading and Tamil-reading elders and mobile users—checking daily darshan timings, booking Homams/Vazhipadu online, sponsoring Annadhanam, and exploring temple heritage.
- **Key Value**: Eliminates horizontal navbar clipping on laptop/desktop screens, lets Tamil-speaking devotees read every pooja, schedule, history milestone, form, and confirmation naturally in Tamil, welcomes visitors on entry with immediate Seva shortcuts, and makes the temple's authentic photography and devotional character shine.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **First-Visit Welcome Experience (Home Screen)**
   - On first entry to the Home page in a browser session, a serene **Swamiye Saranam Ayyappa** devotional welcome popup opens with a clear sanctum image, **Donate Now** and **Book Pooja** quick-seva cards, a language toggle right inside the modal if desired, and a **Continue to Website** button.
   - Dismissing or selecting an action records the session visit so navigating back to Home does not repeatedly interrupt the devotee; devotees can reopen the portal anytime from the header icon to review recorded bookings and donations.
2. **Impressive 5-Tab Dropdown Navigation (Zero Overlap)**
   - **Desktop (`lg` and above)**: Clean three-zone bar with spacious breathing room:
     - *Left Brand Zone*: Temple emblem and single-line wordmark (`Sri Ayyappa Kshetram` / `ஸ்ரீ ஐயப்ப க்ஷேத்திரம்`).
     - *Center 5-Tab Navigation with Dropdown Submenus*:
       1. **Home** *(direct)*
       2. **Temple ▾** *(About Us, Temple History, Administration, Temple Timings)*
       3. **Sevas ▾** *(Pooja Services, Online Pooja Booking, Donations & Annadhanam)*
       4. **Festivals ▾** *(Thiru Uthsavam & Festivals, Events, News & Announcements, Photo Gallery)*
       5. **Contact** *(direct)*
     - *Right Action Zone*: Compact **EN | தமிழ்** segmented language toggle, primary **Book Pooja** button, and Devotee Seva Portal button.
   - **Tablet & Mobile (`below lg`)**: Clean top bar (keeping mobile sticky height compact and well under 15% of viewport) with Brand, **EN | தமிழ்** quick switch, and an expandable accordion drawer organizing the same **Temple**, **Sevas**, and **Festivals** groups with generous `44px+` touch targets.
3. **Instant Full-Site English ↔ Tamil Switching**
   - Clicking **தமிழ்** immediately translates all navigation items, dropdown descriptions, hero titles/subtitles, quick-action cards, all 16 pooja service names & descriptions, 6-step online booking wizard labels/options/27 Nakshatras, daily darshan schedules, 5 historical milestones, 8 Kshetra Nirmanam structures, 8 Thiru Uthsavam pillars, 4 donation causes, gallery categories/captions, news circulars, contact form fields, validation/confirmation messages, welcome modal, and footer.
4. **Clear Temple Photography & Devotional Motif Rhythm**
   - Every page hero renders its temple photograph cleanly behind a soft directional gradient scrim so the architecture, brass oil lamps, and sanctum details are genuinely visible while keeping headline legibility above WCAG AA contrast.
   - All sparkle/AI glyphs (`auto_awesome`, `stars`) are removed globally and replaced with custom devotional SVG icons: **Nilavilakku (Brass Oil Lamp)**, **Sacred Kalasam**, **Temple Bell (Mani)**, **Lotus (Thamarai)**, **Homa Agni**, and **Sacred Archana Bowl**, paired with brass-lamp hairline section dividers.

### Visual Identity & Theme

- **Aesthetic Direction**: Reverent institutional Kerala temple editorial—combining archival museum-grade restraint with warm South Indian devotional craftsmanship.
- **Color Palette & Mood**: Preserves the sacred temple palette with disciplined contrast:
  - *Canvas (`--color-surface`)*: Warm temple ivory (`#fef9ef`) and soft parchment containers (`#f8f3e9`, `#f2ede3`).
  - *Primary (`--color-primary`)*: Deep sanctum maroon (`#460008` / `#681018`) for authoritative headers, footer, and active tabs.
  - *Secondary Accent (`--color-secondary`, `--color-secondary-container`)*: Burnished brass and antique gold (`#7b5800`, `#feca61`, `#ffdea4`) for primary CTAs, lamp dividers, and active highlights.
  - *Tertiary (`--color-tertiary`)*: Deep twilight indigo (`#031d47`) for Kodimaram consecration and sacred water/abhishekam highlights.
- **Typography & Hierarchy**:
  - *English Display & Body*: `Cinzel` for ceremonial headings paired with `Lato` for crisp, comfortable reading (`65–75ch` prose measure, `tabular-nums` on all timings, prices, counts, and countdowns).
  - *Tamil Display & Body*: `Noto Serif Tamil` for sacred headings paired with `Noto Sans Tamil` for clear, balanced Tamil body copy and buttons, with relaxed line-height (`1.6–1.75`) so Tamil vowel glyphs never clip vertically.
- **Interactive Feedback & Motion**: Smooth `150–200ms` compositor-only transitions (`transform`, `opacity`) for dropdown menus, mobile accordions, lightbox previews, and modal reveals; keyboard navigation (`Escape`, `ArrowLeft`/`ArrowRight`, focus outlines) across dropdowns, gallery lightbox, and modals; clear inline error and confirmation banners in the active language.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Grouped 5-Tab Subnav vs. Flat 11-Link Bar**
  - *Chosen Approach*: Consolidate 11 links into 5 logical top-level entries with hover/click accessible dropdown submenus on desktop and collapsible accordion groups on mobile.
  - *Why*: Eliminates the right-edge button clipping shown in the screenshot, creates an impressive luxury temple header with room for the English/Tamil switcher, and works reliably down to `1024px` laptops and `360px` phones.
  - *Alternatives Considered*: A 2-row header or smaller font sizes—passed over because two rows consume excessive vertical viewport space (especially on mobile) and shrinking fonts hurts readability for older devotees.
- **Decision 2 — Centralized Bilingual Context & Typed Dictionary**
  - *Chosen Approach*: Create a dedicated client-side Language Context providing `lang` (`'en' | 'ta'`), `setLang`, and typed lookup helpers backed by comprehensive English and Tamil translation tables for both UI chrome and structured temple datasets (poojas, timings, milestones, nakshatras, gallery, news).
  - *Why*: Instant zero-latency switching with zero API/network dependency, guaranteed natural devotional Tamil terminology (e.g., *கணபதி ஹோமம்*, *திருவுற்சவம்*, *அன்னதானம்*, *சுவாமியே சரணம் ஐயப்பா*), and automatic persistence in `localStorage`.
  - *Alternatives Considered*: Machine-translating at runtime—passed over because automated translation often mangles Sanskrit/Tamil temple terms like *Nirmalya Darshanam*, *Kodimaram Prathishta*, and *Vazhipadu*.
- **Decision 3 — `<img>` Hero Backdrops with Soft Scrim vs. CSS Background Overlays**
  - *Chosen Approach*: Replace inline CSS `background-image` + heavy `80–95%` maroon overlays on all 12 page heroes with a shared `HeroBackdrop` component using `<img referrerPolicy="no-referrer">` plus a soft bottom/side vignette scrim and graceful temple-gradient fallback.
  - *Why*: `referrerPolicy="no-referrer"` prevents CDN image blocking on external Google-hosted photos, and reducing overlay opacity brings out the rich temple courtyard, oil lamps, and gopuram imagery while preserving crisp text legibility.
- **Decision 4 — Custom Devotional SVG Icon Library vs. Generic Sparkle Glyphs**
  - *Chosen Approach*: Build a reusable set of vector devotional icons (Nilavilakku oil lamp, Kalasam, Temple Gopuram, Lotus, Homa Flame, Temple Bell, Conch/Om emblem) and replace every `auto_awesome` / `stars` sparkle icon across all pages, buttons, and modals.
  - *Why*: Removes every "AI tool" visual cue and reinforces an authentic, reverent South Indian temple identity.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        Language Context (EN | தமிழ்)                        │
│  • Persists language preference ('en' default / 'ta') in localStorage      │
│  • Syncs <html lang="en|ta"> & activates Noto Serif/Sans Tamil font stack  │
│  • Supplies bilingual UI strings & localized temple datasets               │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                           Application Shell                                │
│  • Hash-synced routing across all 13 temple views                          │
│  • Local persistence: Pooja Bookings, Donations, Inquiries                 │
│  • Session guard: Auto-opens Welcome Modal once per session on Home        │
└──────┬─────────────────────────────┼───────────────────────────────┬───────┘
       │                             │                               │
       ▼                             ▼                               ▼
┌─────────────────────┐  ┌──────────────────────────┐  ┌─────────────────────┐
│ Responsive Subnav   │  │   Shared Devotional UI   │  │ Welcome & Devotee   │
│ Header              │  │                          │  │ Seva Modal          │
│ • Brand Wordmark    │  │ • DevotionalIcons (SVG)  │  │ • Auto-shows once   │
│ • 5 Tabs + 3        │  │   Lamp, Lotus, Kalasam,  │  │   on Home visit     │
│   Dropdown Submenus │  │   Bell, Agni, Gopuram    │  │ • Donate / Book     │
│ • EN | தமிழ் Toggle │  │ • HeroBackdrop           │  │   Pooja / Continue  │
│ • Book Pooja CTA    │  │   (no-referrer img +     │  │ • Displays recorded │
│ • Mobile Accordion  │  │   soft contrast scrim)   │  │   bookings/donations│
│   Drawer            │  │ • BrassLampDivider       │  │ • Reopenable from   │
│                     │  │ • GalleryLightbox        │  │   Header Portal btn │
└─────────────────────┘  └──────────────────────────┘  └─────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                   12 Fully Bilingual & Responsive Pages                    │
│  Home • About Us • Temple History • Administration • Pooja Services        │
│  Online Booking (6-Step) • Timings • Festivals & Events • News             │
│  Gallery (Masonry + Lightbox) • Donations • Contact Us                     │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Language State (`'en' | 'ta'`)**: Defaults to `'en'`, saved under `sak_lang` in `localStorage`. All structured lists—16 Pooja Services, 16 Booking Options, 27 Nakshatras, 8 Sacred Structures, 5 Historical Milestones, 8 Thiru Uthsavam Elements, 9 Gallery Photos, 4 Temple News Bulletins, 4 Donation Causes, and Morning/Evening Timings—provide matched English and Tamil labels/descriptions keyed by stable IDs so user selections (such as a chosen pooja or category filter) remain intact even if the user toggles language mid-flow.
- **Session Welcome Popup State**: Stored in `sessionStorage` (`sak_welcome_seen`). When the user lands on `home` and the flag is absent, the devotional Welcome Modal opens automatically; closing it or clicking Donate/Book Pooja marks it seen for the rest of the session.
- **Persisted Devotee Records**: Pooja bookings (`sak_bookings`), Donations (`sak_donations`), and Contact Inquiries (`sak_inquiries`) persist in `localStorage` and surface cleanly inside the Devotee Seva Modal in the active language.

### Interactive Component & State Mapping

- **Desktop Dropdown Submenus (`Temple`, `Sevas`, `Festivals`)**: Support hover, click toggle, outside-click dismissal, and `Escape` key closure; selecting any sub-item closes the dropdown, updates the hash route, and highlights the parent tab as active.
- **Mobile Navigation Drawer**: Full-width responsive drawer with collapsible accordion sections for **Temple**, **Sevas**, and **Festivals**, plus direct **EN | தமிழ்** toggle and quick **Book Pooja / Donate Now** buttons.
- **Language Switcher (`EN` / `தமிழ்`)**: Available in both desktop header and mobile header/drawer; toggles context immediately without losing current page route, booking wizard step, or form inputs.
- **Hero Backdrop Resilience**: Each hero image renders via `<img>` with `referrerPolicy="no-referrer"`, smooth load fade-in, a balanced directional scrim (`from-primary/75 via-primary/35 to-primary/15`), and a devotional temple fallback surface if an external image is unreachable.
- **Interactive Workflows (Bilingual)**:
  - *6-Step Online Pooja Booking*: Localized step labels, 16 poojas, date/time slot selection, form validation, 27 Nakshatras in English/Tamil, live summary sidebar, and reference ID confirmation.
  - *Donation & Annadhanam*: Interactive cause cards pre-selecting the offering form, quick INR preset buttons, custom amount input, and Sankalpam confirmation card.
  - *Festivals & Thiru Uthsavam*: 8 interactive Uthsavam pillars updating the ritual detail banner plus live Kodimaram countdown timer with localized unit labels (`Days / நாட்கள்`, `Hours / மணி`, etc.).
  - *Gallery & Lightbox*: Category filter tabs with live count and keyboard-accessible lightbox (`Esc`, `←`, `→`) showing localized titles, categories, and captions.
  - *Contact & Timings*: Copyable temple helpline button with localized confirmation feedback and working devotee inquiry form.
