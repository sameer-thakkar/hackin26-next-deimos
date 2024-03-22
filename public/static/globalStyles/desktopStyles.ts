import { createGlobalStyle } from 'styled-components';

export const DesktopStyles = createGlobalStyle`
  * {
    -moz-box-sizing: border-box;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }

  body,
  html {
    background: #fff;
    color: #444;
    font-family: halyard-text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto,
      Helvetica, Arial, sans-serif;
    font-weight: 400;
    line-height: 1.4;
    margin: 0;
    min-height: 100%;
    padding: 0;
    position: relative;
    width: 100%;
  }

  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    height: 100%;
    text-rendering: optimizeLegibility;
  }

  html body {
    margin: 0 auto;
  }
  
  body {
    background-color: #fff;
    top: 0 !important;
  }

  @media (max-width: 1024px) {
    html {
      font-size: 8px;
    }
  }

  @media (min-width: 1024px) {
    .content-width {
      width: (100vw - 4rem);
    }
    html {
      font-size: 8px;
    }
  }
  
  @media (min-width: 1280px) {
    .content-width {
      width: 120rem;
    }
    html {
      font-size: 9px;
    }
  }

  @media (min-width: 1440px) {
    .content-width {
      width: 120rem;
    }
    html {
      font-size: 10px;
    }
  }

  @media (min-width: 1680px) {
    .content-width {
      width: 135rem;
    }
    html {
      font-size: 10px;
    }
  }

  img {
    opacity: 1;
    transition: opacity 0.3s;
  }

  picture {
    width: 100%;
  }

  div.on-visible picture > img {
    background: #d8dadf;
  }

  img[data-src] {
    opacity: 0;
  }
  
  table {
    border-spacing: 0;
  }
  table td,
  table th {
    padding: 0;
    vertical-align: top;
  }
  .clearfix:after {
    clear: both;
    content: "";
    display: block;
    height: 0;
  }
  .h1,
  .h2,
  .h3,
  .h4,
  .h5,
  h1,
  h2,
  h3,
  h4,
  h5 {
    font-weight: 500;
    line-height: 1.4;
  }
  .h1,
  .h2,
  .h3,
  .h4,
  .h5,
  h1,
  h2,
  h3,
  h4,
  h5,
  li,
  ul {
    -webkit-margin-before: 0;
    -webkit-margin-after: 0;
    -webkit-margin-start: 0;
    -webkit-margin-end: 0;
  }
  li,
  ul {
    -webkit-padding-start: 0;
    -webkit-padding-end: 0;
    -webkit-padding-before: 0;
    -webkit-padding-after: 0;
  }
  h1,
  h2,
  h3,
  h4,
  h5 {
    color: #545454;
  }
  .h1,
  h1 {
    font-size: 2rem;
  }
  .h2,
  h2 {
    font-size: 1.8rem;
  }
  .h3,
  h3 {
    font-size: 1.6rem;
  }
  .h4,
  h4 {
    font-size: 1.4rem;
  }
  .h5,
  h5 {
    font-size: 1.3rem;
  }
  a:not(.block):not(sup),
  label:not(.block):not(sup),
  legend:not(.block):not(sup),
  li:not(.block):not(sup),
  p:not(.block):not(sup),
  span:not(.block):not(sup),
  sup:not(.block):not(sup) {
    font-size: 1.5rem;
    line-height: 1.4;
    text-decoration: none;
  }
  a a,
  a lable,
  a legend,
  a li,
  a p,
  a:not(.block) span,
  label a,
  label lable,
  label legend,
  label li,
  label p,
  label:not(.block) span,
  legend a,
  legend lable,
  legend legend,
  legend li,
  legend p,
  legend:not(.block) span,
  li a,
  li lable,
  li legend,
  li li,
  li p,
  li:not(.block) span,
  p a,
  p lable,
  p legend,
  p li,
  p p,
  p:not(.block) span,
  span a,
  span lable,
  span legend,
  span li,
  span p,
  span:not(.block) span,
  sup a,
  sup lable,
  sup legend,
  sup li,
  sup p,
  sup:not(.block) span {
    font-size: 1em;
  }
  a.block,
  label.block,
  legend.block,
  li.block,
  p.block,
  span.block,
  sup.block {
    display: block;
  }
  sup {
    font-size: 0.38888889em;
  }
  a.block {
    color: #444;
    display: block;
    text-decoration: none;
  }
  a {
    color: #4fc3f7;
    cursor: pointer;
    outline: 0;
    text-decoration: underline;
  }
  a,
  a:active {
    -webkit-transition: color 0.2s ease-in-out 0s;
    -moz-transition: color 0.2s ease-in-out 0s;
    -o-transition: color 0.2s ease-in-out 0s;
    -ms-transition: color 0.2s ease-in-out 0s;
    transition: color 0.2s ease-in-out 0s;
  }
  a:active {
    color: #1eb2f5;
  }
  p {
    margin: 0.66666667em 0;
  }

  html {
    -webkit-text-size-adjust: 100%;
    line-height: 1.15;
    -moz-tab-size: 4;
    -o-tab-size: 4;
    tab-size: 4;
  }
  body {
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial,
      sans-serif, Apple Color Emoji, Segoe UI Emoji;
    margin: 0;
  }
  hr {
    color: inherit;
    height: 0;
  }
  abbr[title] {
    -webkit-text-decoration: underline dotted;
    text-decoration: underline dotted;
  }
  b,
  strong {
    font-weight: bolder;
  }
  code,
  kbd,
  pre,
  samp {
    font-family: ui-monospace, SFMono-Regular, Consolas, Liberation Mono, Menlo,
      monospace;
    font-size: 1em;
  }
  small {
    font-size: 80%;
  }
  sub,
  sup {
    font-size: 75%;
    line-height: 0;
    position: relative;
    vertical-align: baseline;
  }
  sub {
    bottom: -0.25em;
  }
  sup {
    top: -0.5em;
  }
  table {
    border-color: inherit;
    text-indent: 0;
  }
  button,
  input,
  optgroup,
  select,
  textarea {
    font-family: inherit;
    font-size: 100%;
    line-height: 1.15;
    margin: 0;
  }
  button,
  select {
    text-transform: none;
  }
  [type="button"],
  [type="reset"],
  [type="submit"],
  button {
    -webkit-appearance: button;
  }
  ::-moz-focus-inner {
    border-style: none;
    padding: 0;
  }
  :-moz-focusring {
    outline: 1px dotted ButtonText;
  }
  :-moz-ui-invalid {
    box-shadow: none;
  }
  legend {
    padding: 0;
  }
  progress {
    vertical-align: baseline;
  }
  ::-webkit-inner-spin-button,
  ::-webkit-outer-spin-button {
    height: auto;
  }
  [type="search"] {
    -webkit-appearance: textfield;
    outline-offset: -2px;
  }
  ::-webkit-search-decoration {
    -webkit-appearance: none;
  }
  ::-webkit-file-upload-button {
    -webkit-appearance: button;
    font: inherit;
  }
  summary {
    display: list-item;
  }
  blockquote,
  dd,
  dl,
  figure,
  h1,
  h2,
  h3,
  h4,
  h5,
  h6,
  hr,
  p,
  pre {
    margin: 0;
  }
  button {
    background-color: transparent;
    background-image: none;
  }
  button:focus {
    outline: 1px dotted;
    outline: 5px auto -webkit-focus-ring-color;
  }
  fieldset,
  ol,
  ul {
    margin: 0;
    padding: 0;
  }
  ol,
  ul {
    list-style: none;
  }
  html {
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
      Segoe UI, Roboto, Helvetica Neue, Arial, Noto Sans, sans-serif,
      Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol, Noto Color Emoji;
    line-height: 1.5;
  }
  body {
    font-family: inherit;
    line-height: inherit;
  }
  *,
  :after,
  :before {
    border: 0 solid;
    box-sizing: border-box;
  }
  hr {
    border-top-width: 1px;
  }
  img {
    border-style: solid;
  }
  textarea {
    resize: vertical;
  }
  input::-moz-placeholder,
  textarea::-moz-placeholder {
    color: #a1a1aa;
    opacity: 1;
  }
  input:-ms-input-placeholder,
  textarea:-ms-input-placeholder {
    color: #a1a1aa;
    opacity: 1;
  }
  input::placeholder,
  textarea::placeholder {
    color: #a1a1aa;
    opacity: 1;
  }
  [role="button"],
  button {
    cursor: pointer;
  }
  table {
    border-collapse: collapse;
  }
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-size: inherit;
    font-weight: inherit;
  }
  a {
    color: inherit;
    text-decoration: inherit;
  }
  button,
  input,
  optgroup,
  select,
  textarea {
    color: inherit;
    line-height: inherit;
    padding: 0;
  }
  code,
  kbd,
  pre,
  samp {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
      Liberation Mono, Courier New, monospace;
  }
  audio,
  canvas,
  embed,
  iframe,
  img,
  object,
  svg,
  video {
    display: block;
    vertical-align: middle;
  }
  img,
  video {
    height: auto;
    max-width: 100%;
  }

  button:active {
    filter: brightness(0.9) !important;
  }
  button:active,
  button:focus {
    outline: none !important;
  }

  button:disabled,
  button[disabled],
  button[disabled]:active,
  button[disabled]:focus {
    filter: none !important;
    pointer-events: none;
  }

  .overflow-hidden {
    overflow: hidden !important;
  }

  .core-column-container {
    -webkit-box-sizing: border-box;
    -moz-box-sizing: border-box;
    box-sizing: border-box;
    margin: auto auto 6rem;
    max-width: 120rem;
    width: 100%;
  }

  .input-field-animated-wrapper .input-field-animated {
    position: relative;
  }
  .input-field-animated-wrapper input {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    border: 0;
    border-radius: 0;
    color: #545454;
    display: inline-block;
    font-family: halyard-text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto,
      Helvetica, Arial, sans-serif;
    font-size: 1.6em;
    font-weight: 400;
    height: 3em;
    line-height: 1;
    outline: 0;
    padding: 1.4em 0.5em 0.4em 0;
    transition: all 0.2s ease-in-out;
    width: 100%;
  }
  .input-field-animated-wrapper input:focus {
    outline: 0;
  }
  .input-field-animated-wrapper input.filled + label,
  .input-field-animated-wrapper input:focus + label {
    color: #9a9a9a;
    font-size: 10px !important;
    text-transform: uppercase;
    transform: translate3d(0, -1.4em, 0);
  }
  .input-field-animated-wrapper label {
    font-size: 1.5em !important;
    color: #9a9a9a;
    cursor: pointer;
    left: 0;
    position: absolute;
    top: 1.6em;
    transform: translateZ(0);
    transition: all 0.2s ease-in-out;
  }

  .core-section-header-container {
    width: 100%;
  }
  .core-section-header-main-content {
    align-items: center;
    display: flex;
    width: 100%;
  }
  .core-section-cta {
    display: flex;
    flex-grow: 1;
    justify-content: flex-end;
  }

  .cities-list-v2-scroll-wrapper {
    margin: 2rem auto 2.2rem;
    width: 120em;
  }
  .cities-list-v2-scroll-wrapper .city-card-list {
    height: 100%;
  }
  .cities-list-v2-scroll-wrapper .scroll-container {
    height: 23em;
    width: 100em;
  }
  .cities-list-v2-scroll-wrapper .city-card-v2-wrapper {
    -webkit-border-radius: 4px;
    -moz-border-radius: 4px;
    -khtml-border-radius: 4px;
    border-radius: 4px;
    margin: 1.2em;
    position: relative;
    top: 0;
    transition: all 0.2s ease-in-out 0s;
  }
  .cities-list-v2-scroll-wrapper .city-card-v2-wrapper .city-card {
    -webkit-border-radius: 4px;
    -moz-border-radius: 4px;
    -khtml-border-radius: 4px;
    border-radius: 4px;
    height: 100%;
    width: 100%;
  }
  .cities-list-v2-scroll-wrapper .city-card-v2-wrapper .city-image-wrapper {
    height: 18em;
    width: 18em;
  }
  .cities-list-v2-scroll-wrapper
    .city-card-v2-wrapper
    .city-image-wrapper
    .city-image {
    border-radius: 0.4em;
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
  .cities-list-v2-scroll-wrapper .city-card-v2-wrapper .city-bottom-wrapper {
    display: flex;
    flex-direction: column;
    margin-top: 0.8em;
    max-width: 85%;
  }
  .cities-list-v2-scroll-wrapper
    .city-card-v2-wrapper
    .city-bottom-wrapper
    .city-title {
    text-align: left;
  }
  .cities-list-v2-scroll-wrapper
    .city-card-v2-wrapper
    .city-bottom-wrapper
    .city-tag-line {
    margin-top: 0.4em;
  }
  .cities-list-v2-scroll-wrapper .city-card-v2-wrapper:hover {
    top: -0.3em;
  }

  .product-list-wrapper {
    margin: 1.6rem auto auto;
  }
  .product-list-wrapper .display-flex {
    display: flex;
    justify-content: space-around;
  }
  .product-list-wrapper .product-grid-wrapper {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    transform: translateX(-1.15em);
    width: calc(100% + 2em);
  }
  .product-list-wrapper .product-grid-wrapper .product-card-wrapper {
    display: inline-block;
    margin-bottom: 1.25em;
  }
  .product-list-wrapper .product-grid-wrapper {
    grid-gap: 3.2em 2.3em;
    display: grid;
		grid-template-columns: repeat(4, minmax(22rem, 1fr));
    justify-content: unset;
    transform: unset;
    width: auto;
  }
  .product-list-wrapper .product-grid-wrapper .product-card-wrap {
    margin: 0;
    width: 100%;
  }

  .date-list-wrapper.comparison-table {
    display: flex;
    flex: 1;
  }
  .date-list-wrapper .date-list-container {
    align-items: flex-end;
    display: flex;
    flex-direction: row;
  }
  .date-list-wrapper .date-list-container.comparison-table {
    align-items: center;
    flex: 1;
    justify-content: space-between;
    padding: 0;
  }
  .date-list-wrapper .booking-calendar-container {
    position: absolute;
    z-index: 1;
  }

  .core-read-more-container {
    overflow: hidden;
    padding-bottom: 20px;
    position: relative;
  }
  .core-read-more-container .core-read-more-box {
    overflow: hidden;
  }
  .core-read-more-container .core-read-more-text {
    background: #fff;
    color: #24a1b2;
    cursor: pointer;
    font-size: 14px;
    height: 20px;
    line-height: 20px;
    position: absolute;
    transform: translateY(-20px);
    width: 100%;
  }
  .core-read-more-container .core-read-more-text:hover {
    text-decoration: underline;
  }
  .core-read-more-container .core-read-more-text:before {
    background: hsla(0, 0%, 100%, 0);
    background: -webkit-linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
    background: -moz-linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
    background: -o-linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
    background: -ms-linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
    background: linear-gradient(180deg, hsla(0, 0%, 100%, 0), #fff);
    content: "";
    height: 60px;
    pointer-events: none;
    position: absolute;
    transform: translateY(-100%);
    width: 100%;
    z-index: -1;
  }
  .core-read-more-container .inclusion-text:hover {
    text-decoration: none;
  }
  .core-read-more-container .expanded-read-more-text {
    margin-top: 1.6em;
  }
  .core-read-more-container .expanded-read-more-text:before {
    height: 0;
  }
  .core-read-more-container.is-mobile .core-read-more-text {
    text-align: right;
  }
  .core-read-more-container.is-mobile .core-read-more-text:before {
    left: 0;
  }

  .date-selector {
    background: #fff;
    height: 4.8rem;
    position: relative;
    width: 28.2rem;
  }
  .date-selector .date-selection-wrapper {
    align-items: center;
    border: 1px solid #e2e2e2;
    border-radius: 0.2rem;
    cursor: pointer;
    display: flex;
    height: 4.8em;
    justify-content: space-between;
    margin: 2.2em 0;
    padding-right: 1px;
    -webkit-transition: all 0.2s ease-in-out 0s;
    -moz-transition: all 0.2s ease-in-out 0s;
    -o-transition: all 0.2s ease-in-out 0s;
    -ms-transition: all 0.2s ease-in-out 0s;
    transition: all 0.2s ease-in-out 0s;
    width: 100%;
  }
  .date-selector .date-selection-wrapper .date-selection-button {
    align-items: center;
    color: #545454;
    cursor: pointer;
    font-family: halyard-display, -apple-system, BlinkMacSystemFont, Segoe UI,
      Roboto, Helvetica, Arial, sans-serif;
    font-size: 1.5em;
    font-weight: 500;
    padding: 0 1em;
  }
  .date-selector .date-selection-wrapper .dropdown-div {
    align-items: center;
    background: #f2f2f2;
    display: flex;
    height: calc(100% - 1px);
    justify-content: center;
    width: 3em;
  }

  .search-page-wrapper {
	padding-top: 2rem;
}

.core-dropdown-wrapper .core-dropdown {
  position: relative; 
}
.core-dropdown-wrapper .core-dropdown .selected-list-item {
	align-items: center;
	cursor: pointer;
	display: flex;
	height: 100%;
	width: 100%;
}
.core-dropdown-wrapper .core-dropdown .list {
  left: 0;
}
.from-price-wrapper .original-price {
	font-size: 1.3em;
	margin-right: 0.8em;
	opacity: 0.5;
	text-decoration: line-through;
}
.from-price-wrapper .discount {
	text-align: right;
}
.from-price-wrapper {
	align-items: flex-end;
	flex: 1;
	flex-direction: column;
	text-align: right;
}

.core-content-container-pad {
    padding: 4em 0;
}
.core-column-container h1, .core-column-container h2, .core-column-container h3 {
    font-size: 2.4rem;
    line-height: 3.2rem;
}
.compliance-page-heading-1 {
    color: #545454;
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.4;
    margin: 1rem 0;
}

.input-field::placeholder, input.card-number::placeholder, input.expiry-date::placeholder{
    color: rgb(102, 102, 102) !important;
    font-weight: 200 !important;
    letter-spacing: 0.4px !important;
}

  .overflow-hidden {
    overflow: hidden !important;
  }

  /* tailwind */
  .flex {
    display: flex !important;
  }
  .flex-row {
    flex-direction: row !important;
  }
  .items-center {
    align-items: center !important;
  }
  .justify-center {
    justify-content: center !important;
  }
  .justify-between {
    justify-content: space-between !important;
  }
  .justify-end {
	justify-content: flex-end !important;
}
  .flex-row-reverse {
    flex-direction: row-reverse !important;
  }
  .flex-col {
    flex-direction: column !important;
  }
  .flex-col-reverse {
    flex-direction: column-reverse !important;
  }
  .flex-wrap {
    flex-wrap: wrap !important;
  }
  .inline {
    display: inline !important;
  }
  .w-full {
    width: 100% !important;
  }
  .w-auto {
    width: auto !important;
  }
  .w-2 {
    width: 16px !important;
  }
  .h-1\.5 {
    height: 12px !important;
  }
  .ml-2 {
    margin-left: 16px !important;
  }
  .mr-2 {
    margin-right: 16px !important;
  }
  .border-b-default {
    border-bottom-width: 1px !important;
  }
  .border-chalk {
    border-color: rgba(235, 235, 235, 1) !important;
  }
  .hidden {
    display: none !important;
  }
  .min-width-1048 {
    min-width: 1048px !important;
  }
  .max-width-1200 {
    max-width: 1200px;
  }
  .max-width-1248 {
    max-width: 1248px !important;
    padding: 0 24px;
  }
  .mt-auto {
    margin-top: auto !important;
  }
  .mr-auto {
    margin-right: auto !important;
  }
  .mb-auto {
    margin-bottom: auto !important;
  }
  .ml-auto {
    margin-left: auto !important;
  }
  .mt-5 {
	margin-top: 40px !important;
}
.mt-2 {
  margin-top: 16px !important;
}
.ml-\\.5 {
	margin-left: 4px !important;
}
.ml-1 {
  margin-left: 8px !important;
}
.mt-1 {
	margin-top: 8px !important;
}
.mb-1 {
	margin-bottom: 8px !important;
}
.ml-3 {
	margin-left: 24px !important;
}
.mt-3 {
	margin-top: 24px !important;
}
.mb-3 {
	margin-bottom: 24px !important;
}
.mt-4 {
	margin-top: 32px !important;
}
.mt-6 {
	margin-top: 48px !important;
}
.mb-10 {
	margin-bottom: 80px !important;
}
.p-2 {
	padding: 16px !important;
}
.pl-3 {
	padding-left: 24px !important;
}
.pr-3 {
	padding-right: 24px !important;
}
.pt-4 {
  padding-top: 32px !important;
}
.outline-none {
	outline: 2px solid transparent !important;
	outline-offset: 2px !important;
}
.w-1\\/2 {
	width: 50% !important;
}
.w-1\\/6 {
	width: 16.666667% !important;
}
.w-1\\/4 {
	width: 25% !important;
}
.w-2\\/3 {
	width: 66.666667% !important;
}
.fixed {
	position: fixed !important;
}
.absolute {
	position: absolute !important;
}
.relative {
	position: relative !important;
}
.sticky {
	position: sticky !important;
}
.bg-white {
  background-color: rgba(255,255,255, 1) !important;
}
.border-rhapsody {
	border-color: rgba(236,25,67, 1) !important;
}
.capitalize {
	text-transform: capitalize !important;
}
.rounded-ds-sm {
	border-radius: 0.4rem !important;
}
.h-3 {
	height: 24px !important;
}
.w-3 {
	width: 24px !important;
}
.focus\\:border-GRAY-G2:focus {
  border-color: rgba(68, 68, 68, 1) !important;
}
`;
