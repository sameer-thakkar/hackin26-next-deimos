const setVh = () => {
	const svh = document.documentElement.clientHeight * 0.01;
	document.documentElement.style.setProperty('--1svh', svh + 'px');
	const dvh = window.innerHeight * 0.01;
	document.documentElement.style.setProperty('--1dvh', dvh + 'px');

	if (document.body) {
		const fixed = document.createElement('div');
		fixed.style.width = '1px';
		fixed.style.height = '100vh';
		fixed.style.position = 'fixed';
		fixed.style.left = '0';
		fixed.style.top = '0';
		fixed.style.bottom = '0';
		fixed.style.visibility = 'hidden';

		document.body.appendChild(fixed);

		const fixedHeight = fixed.clientHeight;

		fixed.remove();

		const lvh = fixedHeight * 0.01;

		document.documentElement.style.setProperty('--1lvh', lvh + 'px');
	}
};

const FIXED_BOTTOM_VIEWPORT_TRANSLATE_Y_VAR =
	'--fixed-bottom-viewport-translate-y';

// iOS Chrome collapses/expands top + bottom browser chrome during scroll without
// firing visualViewport events for every animation frame. Sample on rAF for a
// short window after each gesture so fixed footers track the visible viewport.
const VIEWPORT_TRACKING_MS = 900;
const VIEWPORT_STABLE_FRAMES_TO_STOP = 6;

let hasInitializedFixedBottomViewportOffset = false;
let lastFixedBottomViewportTranslateY: number | null = null;
let isInFallbackMode = false;

type TVisualViewportLike = Pick<VisualViewport, 'offsetTop' | 'height'>;

/**
 * Distance from the layout viewport bottom to the visual viewport bottom.
 * Clamps offsetTop/height so rubber-band overscroll (Edge, Safari) does not
 * push the footer away from the screen edge.
 */
export const getFixedBottomViewportInset = (
	innerHeight: number,
	viewport: TVisualViewportLike | null | undefined,
): number | null => {
	if (!viewport) {
		return null;
	}

	const offsetTop = Math.max(0, viewport.offsetTop);
	const viewportBottom = Math.min(offsetTop + viewport.height, innerHeight);

	return Math.max(0, innerHeight - viewportBottom);
};

/** Negative translateY (px) to align a bottom-fixed element with the visual viewport. */
export const getFixedBottomViewportTranslateY = (
	innerHeight: number,
	viewport: TVisualViewportLike | null | undefined,
): number | null => {
	const inset = getFixedBottomViewportInset(innerHeight, viewport);

	if (inset === null) {
		return null;
	}

	return -inset;
};

const applyFixedBottomFallbackStyles = () => {
	document.documentElement.style.setProperty(
		FIXED_BOTTOM_VIEWPORT_TRANSLATE_Y_VAR,
		'0px',
	);
};

/** @returns whether the translate value changed */
const setFixedBottomViewportOffset = (): boolean => {
	const viewport = window.visualViewport;

	if (!viewport) {
		if (isInFallbackMode) {
			return false;
		}

		isInFallbackMode = true;
		lastFixedBottomViewportTranslateY = null;
		applyFixedBottomFallbackStyles();
		return true;
	}

	isInFallbackMode = false;
	const translateY = getFixedBottomViewportTranslateY(
		window.innerHeight,
		viewport,
	);

	if (translateY === null) {
		return false;
	}

	if (lastFixedBottomViewportTranslateY === translateY) {
		return false;
	}

	lastFixedBottomViewportTranslateY = translateY;

	document.documentElement.style.setProperty(
		FIXED_BOTTOM_VIEWPORT_TRANSLATE_Y_VAR,
		`${translateY}px`,
	);
	return true;
};

const initializeFixedBottomViewportOffset = () => {
	if (hasInitializedFixedBottomViewportOffset) {
		setFixedBottomViewportOffset();
		return;
	}

	hasInitializedFixedBottomViewportOffset = true;

	let trackingRafId: number | null = null;
	let trackingDeadline = 0;
	let stableFrameCount = 0;

	const runTrackingFrame = () => {
		const changed = setFixedBottomViewportOffset();

		if (changed) {
			stableFrameCount = 0;
			trackingDeadline = Math.max(
				trackingDeadline,
				Date.now() + VIEWPORT_TRACKING_MS,
			);
		} else {
			stableFrameCount += 1;
		}

		const shouldContinue =
			Date.now() < trackingDeadline ||
			stableFrameCount < VIEWPORT_STABLE_FRAMES_TO_STOP;

		if (shouldContinue) {
			trackingRafId = requestAnimationFrame(runTrackingFrame);
			return;
		}

		trackingRafId = null;
	};

	const kickViewportTracking = () => {
		trackingDeadline = Math.max(
			trackingDeadline,
			Date.now() + VIEWPORT_TRACKING_MS,
		);
		stableFrameCount = 0;

		if (trackingRafId !== null) {
			return;
		}

		trackingRafId = requestAnimationFrame(runTrackingFrame);
	};

	setFixedBottomViewportOffset();

	window.addEventListener('resize', kickViewportTracking, { passive: true });
	window.addEventListener('scroll', kickViewportTracking, { passive: true });
	window.addEventListener('touchend', kickViewportTracking, {
		passive: true,
	});
	window.addEventListener('pageshow', kickViewportTracking, {
		passive: true,
	});
	window.visualViewport?.addEventListener('resize', kickViewportTracking, {
		passive: true,
	});
	window.visualViewport?.addEventListener('scroll', kickViewportTracking, {
		passive: true,
	});
	document.addEventListener('visibilitychange', kickViewportTracking, {
		passive: true,
	});
};

export const initializeDynamicViewPorts = ({ isMobile = true }) => {
	// SSR support
	if (typeof window === 'undefined') {
		return;
	}

	// Don't run on desktop browsers
	if (!isMobile) {
		return;
	}

	initializeFixedBottomViewportOffset();

	// Don't run polyfill if browser supports the units natively
	if (
		'CSS' in window &&
		'supports' in window.CSS &&
		window.CSS.supports('height: 100svh') &&
		window.CSS.supports('height: 100dvh') &&
		window.CSS.supports('height: 100lvh')
	) {
		return;
	}

	// We run the calculation as soon as possible (eg. the script is in document head)
	setVh();

	// We run the calculation again when DOM has loaded
	document.addEventListener('DOMContentLoaded', function () {
		setVh();
	});

	// We run the calculation when window is resized
	window.addEventListener('resize', function () {
		setVh();
	});
};
