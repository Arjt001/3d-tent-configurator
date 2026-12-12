# Interactive Tent Configurator

A responsive, schema-driven tent configurator built with React, TypeScript, Three.js and React Three Fiber. It combines an interactive 3D tent preview with a synchronized 2D artwork editor, configurable tent variants, service-based mock pricing, a Shopify-shaped local demo cart, and a downloadable production-summary PDF.

> **Technical-test scope:** Pricing and commerce are implemented as mock services. The cart uses a Shopify-style line-item payload and browser-local storage for demonstration. It does not contact a live Shopify store, create orders, or process payments.

## Live demo

**Demo URL:** _Add your deployed URL here._

**Repository:** _Add your GitHub/GitLab repository URL here._

## Features

- **Interactive 3D preview:** View and rotate the selected tent model, with selectable customizable sections.
- **Multiple tent variants:** Switch between the supplied tent sizes/models using the product schema.
- **2D artwork editor:** Add logo/image and text layers, then position, scale, rotate and style them.
- **Independent section customization:** Change fabric colours and artwork independently for supported tent sections.
- **2D/3D synchronization:** Artwork changes update the texture compositor and are reflected on the 3D model.
- **Panel artwork workflow:** Use shared/repeated artwork or individual panel artwork where supported.
- **Layer management:** Select, duplicate, reorder and remove artwork layers; undo and redo editing changes.
- **Dynamic mock pricing:** Obtain a structured quote through a pricing service, including variant adjustments and customization charges.
- **Mock cart integration:** Prepare a Shopify-shaped cart payload and add the configuration to a browser-local demonstration cart.
- **Production PDF:** Download a configuration summary containing product information, pricing, customization details and visual previews.
- **Iframe-friendly mode:** Embed the configurator using `?embed=true`.
- **Responsive interface:** Mobile action menu, larger touch controls and responsive media/layout behaviour.

## Technology stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js
- React Three Fiber
- `@react-three/drei`
- Zustand
- jsPDF

Package versions are recorded in `package.json` and the lockfile.

## Getting started

### Prerequisites

- Node.js and npm
- The project source code
- The required tent GLB model assets

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Type-check the application

```bash
npx tsc --noEmit -p tsconfig.app.json
```

### Create a production build

```bash
npm run build
```

The production-ready static files are generated in the `dist/` directory.

### Preview the production build locally

```bash
npm run preview
```

Use the URL printed by Vite to test the production build locally before deployment. This is a local preview URL, not a public deployment URL.

## Required 3D assets

Place the tent GLB files in `public/models/` using the paths configured in the product schema:

```text
public/
└── models/
    ├── Tent 6.5_6.5.glb
    ├── Tent_5_5.glb
    └── Tent_8_8.glb
```

The schema maps the available model variants to these assets:

| Variant ID | Display name | Model path |
|---|---|---|
| `tent-5` | 5 × 5 Tent Model | `/models/Tent_5_5.glb` |
| `tent-6-5` | 6.5 × 6.5 Tent Model | `/models/Tent 6.5_6.5.glb` |
| `tent-8` | 8 × 8 Tent Model | `/models/Tent_8_8.glb` |

The product schema is the source of truth for model paths, available sections and mesh bindings. Verify model-to-variant mapping and printable mesh/UV assignments against the actual GLB geometry before production use.

## Architecture

The application separates product configuration, state, rendering, editing and service responsibilities.

```text
src/
├── App.tsx
├── config/
│   ├── products/
│   │   └── tent10x10.schema.ts
│   └── meshSectionResolver.ts
├── components/
│   ├── viewer3d/
│   │   └── TentCanvas3D.tsx
│   ├── editor2d/
│   │   └── ArtworkEditor2D.tsx
│   ├── controls/
│   │   └── ControlSidebar.tsx
│   ├── summary/
│   │   └── ConfigurationSummary.tsx
│   └── checkout/
│       └── CartPayloadModal.tsx
├── engine/
│   ├── ModelManager.ts
│   ├── MaterialManager.ts
│   └── TextureCompositor.ts
├── services/
│   ├── pricingService.ts
│   ├── shopifyService.ts
│   └── pdfExportService.ts
├── store/
│   ├── useConfiguratorStore.ts
│   └── useThemeStore.ts
├── types/
│   └── configurator.types.ts
└── styles.css
```

### Product schema

`src/config/products/tent10x10.schema.ts` defines product-specific information:

- Product identity, dimensions and currency
- Available variants and their GLB model paths
- Customizable sections
- Mesh/material bindings and UV-region mappings
- Demonstration pricing configuration

The schema keeps product-specific rules out of generic UI and rendering components.

### Configuration state

`src/store/useConfiguratorStore.ts` uses Zustand to manage the active product configuration and editor state. The configuration is structured around product and variant identifiers, section customizations, artwork layers, panel-specific artwork, visibility and configuration metadata.

### 3D rendering and texture composition

`TentCanvas3D` loads and displays the selected GLB model through React Three Fiber.

- `ModelManager` resolves model geometry against schema mesh bindings.
- `MaterialManager` applies supported material changes.
- `TextureCompositor` draws the fabric base colour and artwork into canvas textures used by the 3D model.

The compositor updates the relevant texture when artwork changes, avoiding a full scene rebuild for every edit.

### 2D editing and synchronization

The 2D editor and 3D viewer use the same configuration state.

1. The user changes a fabric colour, logo, text layer or transform.
2. The editor updates the relevant configuration in Zustand.
3. The texture compositor redraws the corresponding fabric artwork.
4. The 3D viewer displays the updated texture.

The product schema determines which sections are available for each tent variant.

## Dynamic pricing service

Pricing is isolated in `src/services/pricingService.ts`. The interface requests a quote from the service and displays the returned line items and total. Pricing rules are not embedded directly in presentation components.

The current rate card uses **illustrative mock values for this technical demonstration only**:

| Pricing component | Demo value |
|---|---:|
| Base tent price | ₹15,000 |
| 5 × 5 variant adjustment | −₹3,000 |
| 6.5 × 6.5 variant adjustment | ₹0 |
| 8 × 8 variant adjustment | +₹5,000 |
| Per-logo customization | ₹500 |
| Per-text-layer customization | ₹150 |

The demonstration calculation is:

```text
Total =
  Base tent price
  + Selected variant adjustment
  + (Logo count × Per-logo fee)
  + (Text-layer count × Per-text-layer fee)
```

Example: a 6.5 × 6.5 tent with one logo and one text layer:

```text
₹15,000 + ₹0 + ₹500 + ₹150 = ₹15,650
```

The service returns a structured quote containing a quote reference, product and variant identifiers, line items, currency and total. A real pricing/CRM API can replace the mock implementation while retaining the service boundary and quote contract.

> These figures are not supplier-approved prices or a commercial quotation.

## Shopify-style mock cart

`src/services/shopifyService.ts` provides the commerce integration boundary for this technical test.

The current mock flow:

1. Validates that the quote matches the active product and variant.
2. Builds a Shopify-style cart payload with a line item, quantity and configuration properties.
3. Uses an internal mock variant key rather than a real Shopify variant ID.
4. Adds the prepared item to a browser-local demonstration cart.
5. Persists the demonstration cart in browser `localStorage`.

The cart review interface displays the payload, quote, cart items and accumulated demo total. The user can copy the payload or clear the local demo cart.

**This is not a live Shopify integration.** It does not call Shopify's Ajax Cart API or Storefront API, open checkout, create an order or process payment. A production adapter can replace the mock service once real variant IDs, storefront configuration and server-side validation are available.

## Configuration and production PDF

`src/services/pdfExportService.ts` generates a downloadable production-summary PDF from the active configuration.

The export uses the selected product/variant, price quote and available 2D/3D preview canvases. It validates the relationship between the configuration and quote before generating the document.

The PDF is intended to communicate:

- Product and selected variant
- Configuration reference and dimensions
- Price breakdown and estimated total, when a valid quote is available
- Customizable section colours and visibility
- Logo and text layer details
- 3D product preview
- 2D artwork/print preview
- Production notes where provided

The PDF is a configuration summary, not a certified manufacturing print file. Supplier-specific bleed, seam allowances, safe zones, print resolution and manufacturing tolerances must be confirmed before production.

## Iframe embedding

The application supports an embed-friendly mode using the `embed` query parameter.

Example:

```html
<iframe
  src="https://YOUR-DEPLOYED-CONFIGURATOR-URL/?embed=true"
  title="Canopy Studio Tent Configurator"
  width="100%"
  height="900"
  loading="lazy"
  allow="clipboard-write"
  style="width: 100%; max-width: 100%; border: 0;"
></iframe>
```

Replace the example URL with the deployed configurator URL. The host page should provide an appropriate iframe height and configure its own frame/security policies to permit the embed.

The current mock cart is local to the configurator's browser origin. It does not send cart messages to a Shopify storefront in mock mode.

## Responsive behaviour

The interface includes mobile-specific behaviour while retaining the desktop workspace layout:

- Header actions collapse into a compact menu on smaller screens.
- The mobile menu exposes editing/history and theme actions.
- The workspace can scroll vertically on narrow screens.
- Common controls use larger touch targets.
- Images, videos, iframes and canvases are constrained to available width.
- Long identifiers and JSON payloads wrap or scroll inside their own containers.

Test on actual mobile browsers, particularly 3D interactions, artwork selection/dragging, modal scrolling and PDF export.

## Key technical decisions

- **Schema-driven product definitions:** Product variants and section bindings are configuration data rather than rules scattered across the UI.
- **Centralized configuration state:** The 2D editor and 3D viewer consume the same structured configuration.
- **Rendering/service separation:** Pricing, cart preparation and PDF generation are handled by service modules.
- **Explicit mock boundaries:** Demonstration pricing and commerce behaviour are clearly identified as mocks and can be replaced by real APIs.
- **Reusable architecture:** Another product can be supported by supplying a different product schema, model assets and mesh bindings.

## Known limitations and production follow-up

This repository demonstrates the requested engineering approach; it is not a complete production commerce platform.

Before production deployment:

- Replace illustrative pricing with approved supplier rates or a real pricing API.
- Replace the local mock cart with a real Shopify integration and real variant IDs.
- Add server-side validation for prices, configuration, quantities and uploaded assets.
- Store uploaded artwork and generated previews in durable storage and reference them by URL or asset ID.
- Verify GLB package mapping, mesh bindings and printable UV layouts.
- Confirm print safe zones, bleed, seam allowances, dimensions and supplier output requirements.
- Test performance and memory usage on target mobile devices with production 3D assets.
- Configure deployment, iframe permissions and content-security policies.

## Assignment context

This project was developed against the supplied **Interactive Product Configurator** technical-test brief. The brief requests a React and TypeScript configurator with independently customizable product sections, text and image uploads, colour and positioning controls, synchronized 2D/3D editing, structured configuration data, reusable architecture, responsive behaviour, iframe embedding, an API-oriented pricing approach, a Shopify integration or mock integration, and a configuration/production PDF.

The current implementation demonstrates the pricing and commerce integration boundaries with mock services and a local demonstration cart rather than claiming a live Shopify or payment integration.
