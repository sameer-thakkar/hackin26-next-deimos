import { createGlobalStyle } from 'styled-components';

export const MobileStyles = createGlobalStyle`
html {
	font-size: 10px;
}

body,
html {
	background: #fff;
	color: #444;
	font-family: halyard-text, -apple-system, BlinkMacSystemFont, Segoe UI,
		Roboto, Helvetica, Arial, sans-serif;
	font-weight: 400;
	height: 100%;
	line-height: 1.4;
	margin: 0;
	padding: 0;
	position: relative;
	width: 100%;
}
html {
	-webkit-font-smoothing: antialiased;
	-moz-osx-font-smoothing: grayscale;
	font-size: 62.5% !important;
	min-width: 0;
	text-rendering: optimizeLegibility;
}
html body {
	margin: 0 auto;
	min-width: 0;
}
html body .zopim {
	display: none !important;
}
body {
	background-color: #fff;
}
@media (min-width: 600px) {
	html {
		font-size: 75%;
	}
}
@media (min-width: 768px) {
	html {
		font-size: 87.5%;
	}
}
* {
	-moz-box-sizing: border-box;
	-webkit-box-sizing: border-box;
	box-sizing: border-box;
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
	content: '';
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
	font-size: 1.4rem;
	line-height: 1.4;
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
	text-decoration: underline;
}
a:active {
	color: #1eb2f5;
	-webkit-transition: color 0.2s ease-in-out 0s;
	-moz-transition: color 0.2s ease-in-out 0s;
	-o-transition: color 0.2s ease-in-out 0s;
	-ms-transition: color 0.2s ease-in-out 0s;
	transition: color 0.2s ease-in-out 0s;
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
[type='button'],
[type='reset'],
[type='submit'],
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
[type='search'] {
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
[role='button'],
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

:not(input) {
	-webkit-touch-callout: none;
	-webkit-tap-highlight-color: rgba(255, 255, 255, 0);
	-webkit-user-select: none;
	-khtml-user-select: none;
	-moz-user-select: none;
	-ms-user-select: none;
	user-select: none;
}

.overflow-hidden {
	overflow: hidden !important;
}

.core-section-header-container {
    width: 100%;
  }
  .feed-page-wrapper .feed-container.no-top-padding {
    padding-top: 0;
  }
  .feed-page-wrapper .feed-container {
	-webkit-tap-highlight-color: rgba(0, 0, 0, 0);
	position: relative;
}
.circular-categories-container.view-all .view-all-link-wrapper {
	align-items: center;
	display: flex;
	position: absolute;
	right: 2.4em;
	top: 0.8em;
}
.circular-categories-container.view-all .view-all-link-wrapper a {
	align-items: center;
	display: flex;
	text-decoration: none;
}
.circular-categories-container.view-all .view-all-link-wrapper a svg {
	height: 0.85714286em;
	margin-left: 0.28571429em;
	width: 0.85714286em;
}
.circular-categories-wrapper {
	-webkit-overflow-scrolling: touch;
	-ms-overflow-style: none;
	overflow: auto;
	padding: 0 1.8em 1em;
	scrollbar-width: none;
	white-space: nowrap;
}
.circular-categories-wrapper::-webkit-scrollbar {
	display: none;
}

.feed-container .feed-elements-heading {
	color: #444;
	margin: 2.4em 0;
	padding: 0 2.4em;
}

.product-list-wrapper .product-grid-wrapper {
	-webkit-overflow-scrolling: touch;
	display: flex;
	overflow-x: auto;
	padding: 0 0.8em 2.4em 2.4em;
	transform: translateZ(0);
}
.product-list-wrapper .product-grid-wrapper::-webkit-scrollbar-track {
	background-color: transparent;
	border-radius: 10px;
	margin: 0 20px;
}
.product-list-wrapper .product-grid-wrapper::-webkit-scrollbar {
	background-color: transparent;
	height: 2px;
	width: 2px;
}
.product-list-wrapper .product-grid-wrapper::-webkit-scrollbar-thumb {
	background-color: transparent;
	border-radius: 10px;
	width: 75px;
}

.product-list-wrapper .product-grid-wrapper .product-card-on-visible {
	margin-right: 1.6rem;
}

.selector-modal .selection-list .selection-list-item {
	border-bottom: 0.5px solid #ebebeb;
	cursor: pointer;
	display: flex;
	justify-content: space-between;
	padding: 1em 0;
}
.selector-modal .modal-header .search-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;

	svg {
		margin: 0 1rem;
	}
}
.selector-modal .modal-header .search-bar input {
	-webkit-appearance: none;
	border: none;
	width: 100%;

	&:focus {
		outline: none;
	}
}
.selector-modal .modal-header .search-bar svg.search-icon {
	fill: #545454;
	flex-shrink: 0;
}
.selector-modal .selection-list p {
	margin: 1.5rem 0;
}

.product-list-wrapper {
	margin-bottom: 2rem;
	overflow: visible;
	padding: 0;
	position: relative;
	width: auto;
}
.product-list-wrapper .show-more .show-more-container-mobile {
	align-items: center;
	display: flex;
	justify-content: center;
}
.product-list-wrapper .show-more svg {
	stroke: #444;
	stroke-width: 0.13rem;
	height: 1rem;
	margin-left: 0.3em;
	width: 1rem;
}
.product-list-wrapper .show-more {
	align-items: center;
	background: none;
	color: #444;
	display: inline-flex;
	height: auto;
	margin: 0;
	padding: 0;
	position: absolute;
	right: 2.4rem;
	text-decoration: none;
	top: -4.5rem;
	width: auto;
}
.product-list-wrapper .show-more:hover {
	box-shadow: none;
}
.feed-container {
	-webkit-tap-highlight-color: rgba(0, 0, 0, 0);
	background: #fff;
	position: relative;
}

.from-price-wrapper {
	margin-left: auto;
	text-align: right;
}
.from-price-wrapper .original-price {
	color: #444444;
	margin-right: 0.8rem;
	opacity: 0.5;
	text-decoration: line-through;
}

.product-booking-wrapper {
	background: #fff;
	overflow-x: hidden;
}
.product-booking-wrapper .after-date-wrapper {
	background: #fff;
	min-height: calc(100vh - 5em);
}

.tour-time-selection-wrapper.seat-list .seat-time-selector-wrapper {
	height: fit-content !important;
}
.seat-time-selector-wrapper {
	top: 5.6rem;
}
.tour-time-selection-wrapper .seat-time-selector-wrapper {
	background: #fff;
	position: fixed;
	width: 100%;
	z-index: 1;
}
.times-wrapper .tour-slots-list-wrapper {
	-webkit-overflow-scrolling: touch;
	background: #fff;
	overflow-y: scroll;
	width: 100%;
}
.times-wrapper .tour-slots-list-wrapper.selection {
	padding-bottom: calc(100vh - 50.4rem);
}
.times-wrapper .tour-slots-list-wrapper .tour-slots-wrapper {
	align-items: center;
	display: flex;
	min-height: 6.2em;
	overflow: hidden;
	padding: 1.2rem;
	position: relative;
	transition: all 0.3s ease-in-out;
}
.times-wrapper .tour-slots-list-wrapper .tour-slots-wrapper.hidden {
	margin-bottom: 0;
	max-height: 0;
}
.times-wrapper .tour-slots-list-wrapper .tour-slots-wrapper.unavailable {
	opacity: 0.5;
}
.booking-flow-entry-wrapper {
	height: 100%;
}

.date-list-wrapper {
	align-items: center;
	display: flex;
	flex-direction: row;
	overflow-x: scroll;
	padding: 0 1.4rem 2rem 2.4rem;
}
.date-list-wrapper .date-list-container {
	align-items: flex-end;
	display: flex;
	flex-direction: row;
}

.payment-section-wrapper {
	padding: 1.6rem 2.4rem 2rem;
}

.product-checkout-wrapper {
	padding-bottom: 6em;
}

.core-container-content-pad-mobile {
	padding: 2em 2em 12.8em;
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

/* tailwind */
.visible {
	visibility: visible !important;
}
.fixed {
	position: fixed !important;
}
.absolute {
	position: absolute !important;
}
.flex {
	display: flex !important;
}
.flex-row {
	flex-direction: row !important;
}
.flex-col {
	flex-direction: column !important;
}
.items-center {
	align-items: center !important;
}
.justify-between {
    justify-content: space-between !important;
}
.flex-wrap {
    flex-wrap: wrap !important;
}
.mt-3 {
	margin-top: 24px !important;
}
.mr-3 {
	margin-right: 24px !important;
}
.mb-3 {
	margin-bottom: 24px !important;
}
.ml-3 {
	margin-left: 24px !important;
}
.mx-3 {
	margin-left: 24px !important;
	margin-right: 24px !important;
}
.w-full {
	width: 100% !important;
}
.p-2 {
	padding: 16px !important;
}
.mt-1 {
	margin-top: 8px !important;
}
.mr-1 {
	margin-right: 8px !important;
}
.mb-1 {
	margin-bottom: 8px !important;
}
.ml-1 {
	margin-left: 8px !important;
}
.mt-1\\.5 {
	margin-top: 12px !important;
}
.mt-2 {
	margin-top: 16px !important;
}
.mt-4 {
	margin-top: 32px !important;
}
.mb-2 {
	margin-bottom: 16px !important;
}
.mb-6 {
	margin-bottom: 48px !important;
}
.capitalize {
	text-transform: capitalize !important;
}
.pl-3 {
	padding-left: 24px !important;
}
.pr-3 {
padding-right: 24px !important;
}
.pr-6 {
	padding-right: 48px !important;
}
.pt-4 {
	padding-top: 32px !important;
}
.mb-4 {
	margin-bottom: 32px !important;
}
.h-2 {
	height: 16px !important;
}
.h-3 {
	height: 24px !important;
}
.w-3 {
	width: 24px !important;
}
.rounded-ds-sm {
	border-radius: 0.4rem !important;
}
.leading-none {
	line-height: 1 !important;
}
.relative {
	position: relative !important;
}
.focus\\:border-GRAY-G2:focus {
	--tw-border-opacity: 1 !important;
	border-color: rgba(68, 68, 68, var(--tw-border-opacity)) !important;
}
.outline-none {
	outline: 2px solid transparent !important;
	outline-offset: 2px !important;
}
.cursor-pointer {
	cursor: pointer !important;
}
.border-rhapsody {
	border-color: rgba(236,25,67, 1) !important;
}
`;
