/** **Note:** this util does not verify if event is already attached,
		that logic needs to be handled in parent Component/Fn.
 */
export const waitForEventWithTimeout = ({
	emitter,
	eventName,
	timeout,
	validatorFn = null,
}) => {
	return new Promise((resolve, reject) => {
		let timer;

		const listener = data => {
			try {
				if (validatorFn && !validatorFn(data)) return;
			} catch (e) {
				//
			}
			clearTimeout(timer);
			emitter.removeEventListener(eventName, listener);
			resolve(data);
		};

		emitter.addEventListener(eventName, listener);
		timer = setTimeout(() => {
			emitter.removeEventListener(eventName, listener);
			reject({});
		}, timeout);
	});
};
