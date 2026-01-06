import { css, cva } from '@headout/pixie/css';

const LOADER_OVERLAY_Z_INDEX = 100000002; // Highest z-index to ensure overlay stays on top

/**
 * Overlay container for loaders that prevents flicker during route changes.
 * Always rendered but visibility controlled via CSS.
 */
export const loaderOverlayStyles = css({
	position: 'fixed',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
});

/**
 * Styles for visible loader overlay (when loader should be shown)
 */
export const loaderOverlayVisibleStyles = css({
	zIndex: LOADER_OVERLAY_Z_INDEX,
	opacity: 1,
	pointerEvents: 'auto',
	visibility: 'visible',
	willChange: 'opacity',
});

/**
 * Styles for hidden loader overlay (when loader should not be shown)
 */
export const loaderOverlayHiddenStyles = css({
	zIndex: -1,
	opacity: 0,
	pointerEvents: 'none',
	visibility: 'hidden',
});

export const mainContentStyles = cva({
	base: { opacity: 'opacity.100', pointerEvents: 'auto' },
	variants: {
		isVisible: {
			false: {
				opacity: 'opacity.0',
				pointerEvents: 'none',
			},
		},
		hasError: {
			true: {
				opacity: 'opacity.0',
				pointerEvents: 'none',
				display: 'none',
			},
		},
	},
});
