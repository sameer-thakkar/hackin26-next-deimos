let supportsPassive = false;
try {
	const opts = Object.defineProperty({}, 'passive', {
		get: () => {
			supportsPassive = true;
		},
	});
	window.addEventListener('test', null, opts);
} catch (e) {
	/* do nothing */
}

const addPassiveEventListener = (elem, event, fn) => {
	elem.addEventListener(
		event,
		fn,
		supportsPassive ? { passive: true } : false,
	);
};

export default addPassiveEventListener;
