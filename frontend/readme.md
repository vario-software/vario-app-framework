# VARIO App Framework — Frontend

The browser-side part of the [VARIO App Framework](https://github.com/vario-software/vario-app-framework). A VARIO Cloud App runs in an iframe inside the ERP; this package provides what it needs there:

- **Corporate-design CSS** — buttons, inputs, cards, datagrids, checkboxes, toggles, chips and segmented controls, so the App matches the ERP
- **Communication helpers** — `sendMain` / `receiveMain` for the postMessage protocol between App and ERP
- **Integration utilities** — frame height transfer, App token handling, shared settings, screen-size classes, sticky-nav buttons and edit mode

```bash
npm install @vario-software/vario-app-framework-frontend
```

```html
<link rel="stylesheet" href="node_modules/@vario-software/vario-app-framework-frontend/style/index.css">
```

```javascript
import { sendMain, receiveMain } from '@vario-software/vario-app-framework-frontend/script/communication.js';

sendMain({ height: document.body.scrollHeight });
```

Installing [`@vario-software/vario-app-framework`](https://www.npmjs.com/package/@vario-software/vario-app-framework) pulls in this package together with the backend part.

## Chips and segmented control

Chips show a state, tags or a filter. The tone is one of `v-secondary`, `v-accent`, `v-positive`, `v-negative`, `v-warning` or `v-info`; without a tone the chip is neutral. `v-dense` and `v-outline` change the shape, `v-tag` adds a color dot, `v-selected` marks an active filter:

```html
<span class="v-chip v-positive">Paid</span>
<span class="v-chip v-dense v-tag" style="--v-chip-tone: #8e24aa">Sales</span>
<button class="v-chip v-selected" type="button">Open</button>
```

The text color is mixed from the tone. Light tones such as yellow stay readable with `--v-chip-ink: 40%`.

The segmented control switches between a few options and consists of radio buttons with labels. `v-dense` makes it smaller, `v-spread` stretches it to the full width:

```html
<div class="v-segmented" role="radiogroup" aria-label="Period">
  <input id="day" type="radio" name="period" value="day" checked><label for="day">Day</label>
  <input id="week" type="radio" name="period" value="week"><label for="week">Week</label>
</div>
```

## Dark mode

`script/index.js` sets `v-dark` on `body` when the ERP runs in dark or accessible mode, plus `v-uimode-barrierfree` in accessible mode. All components follow. The body turns transparent, so the ERP shows through behind the App. Own styles with fixed light colors need a `.v-dark` counterpart.

## Tenant corporate design

Tenants can set their own appearance in the ERP (primary and accent color, logo, application name). The ERP answers the App's `ready` message with a `corporateDesign` message and sends it again whenever the appearance changes:

```javascript
{
  appTitle: 'VARIO Cloud',
  logo: 'data:image/png;base64,…', // or null
  primaryColor: '#0057b8',          // or null for the VARIO default
  accentColor: null,
  variables: {
    light: { '--v-secondary': '#0057b8', '--v-on-secondary': '#ffffff', … },
    dark: { '--v-secondary': '#005dc7', … },
  },
}
```

`script/index.js` applies the CSS variables to `:root` automatically, matching the App's UI mode, so the corporate-design CSS follows the tenant's colors. Without a custom appearance `variables.light` and `variables.dark` are empty and the VARIO defaults stay. Apps that load the scripts individually call `initCorporateDesign()` together with `secureIntegration()`, so the answer to `ready` is not missed.

```javascript
import { getCorporateDesign } from '@vario-software/vario-app-framework-frontend/script/corporateDesign.js';
import { receiveMain } from '@vario-software/vario-app-framework-frontend/script/communication.js';

const { logo, appTitle } = getCorporateDesign() ?? {};

receiveMain({ corporateDesign: design => updateHeader(design) });
```

## Tabs and dashboard widgets

UI integrations can add tabs to detail pages (`account.tabs`, `article.tabs`, `asset.tabs`, `deal.tabs`, `project.tabs`, `tasks.tabs`, `inventory.tabs`, `document.tabs`) and widgets to dashboards (`dashboard.<home|crm|account|documentLine|article|asset|deal|project|task|storage|finance|salesChannel>`). A tab shows a counter when the App provides `<id>.badge`.

## VARIO Cloud developer resources

- [Understand VARIO Cloud Apps](https://developer.vario-software.de/documentation/apps/introduction)
- [Build your first VARIO Cloud App](https://developer.vario-software.de/documentation/apps/quickstart)
- [Browse the VARIO Cloud Developer Docs](https://developer.vario-software.de/)
- [View the source code on GitHub](https://github.com/vario-software/vario-app-framework)
