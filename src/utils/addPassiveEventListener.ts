let supportsPassive = false;
try {
	const opts = Object.defineProperty({}, 'passive', {
		get: () => (supportsPassive = true),
	});
	// @ts-expect-error TS(2769): No overload matches this call.
	window.addEventListener('test', null, opts);
} catch (e) {
	/* do nothing */
}

const addPassiveEventListener = (
	elem: HTMLElement | (Window & typeof globalThis),
	event: 'scroll' | 'resize',
	fn: () => void,
) => {
	elem.addEventListener(
		event,
		fn,
		supportsPassive ? { passive: true } : false,
	);
};

export default addPassiveEventListener;
