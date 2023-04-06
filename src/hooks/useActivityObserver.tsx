import React from 'react';

import { debounce } from 'Utils/gen';

import { ACTIVITY_TYPES } from 'Constants/constants';

const useActivityObserver = (ref = null, debounceTime = 250) => {
	const getActivityObject = (type: any) => {
		const timestamp = new Date().getTime();
		return {
			[type]: {
				timestamp,
			},
			lastAction: {
				type: type,
				timestamp,
			},
		};
	};
	const [lastActivity, setActivity] = React.useState(
		getActivityObject(ACTIVITY_TYPES.MOUNT),
	);

	React.useEffect(() => {
		if (typeof window === 'undefined') {
			return;
		}

		const targetEl = ref ? ref : window;

		const debouncedOnInput = debounce(() => {
			setActivity({
				...lastActivity,
				...getActivityObject(ACTIVITY_TYPES.KEY_PRESS),
			});
		}, debounceTime);

		const onClick = () => {
			setActivity({
				...lastActivity,
				...getActivityObject(ACTIVITY_TYPES.CLICK),
			});
		};

		const debouncedOnScroll = debounce(() => {
			setActivity({
				...lastActivity,
				...getActivityObject(ACTIVITY_TYPES.SCROLL),
			});
		}, debounceTime);

		// Focus out of tab / screen lock etc. (exit intent)
		const onBlur = () => {
			setActivity({
				...lastActivity,
				...getActivityObject(ACTIVITY_TYPES.BLUR),
			});
		};

		const onFocus = () => {
			setActivity({
				...lastActivity,
				...getActivityObject(ACTIVITY_TYPES.FOCUS),
			});
		};

		const inputBoxes = window.document.querySelectorAll('input');
		inputBoxes?.forEach(element => {
			element?.addEventListener?.('input', debouncedOnInput);
		});

		targetEl.addEventListener('keypress', debouncedOnInput);
		targetEl.addEventListener('click', onClick);
		targetEl.addEventListener('scroll', debouncedOnScroll);
		targetEl.addEventListener('blur', onBlur);
		targetEl.addEventListener('focus', onFocus);

		return () => {
			targetEl.removeEventListener('keypress', debouncedOnInput);
			targetEl.removeEventListener('click', onClick);
			targetEl.removeEventListener('scroll', debouncedOnScroll);
			inputBoxes?.forEach(inputBox => {
				inputBox?.removeEventListener?.('input', debouncedOnInput);
			});
			targetEl.removeEventListener('blur', onBlur);
			targetEl.removeEventListener('focus', onFocus);
		};
	}, []);

	return lastActivity;
};

export default useActivityObserver;
