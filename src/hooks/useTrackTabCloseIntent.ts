import { useEffect } from 'react';

function addEvent(obj, evt, func) {
	if (obj.addEventListener) {
		obj.addEventListener(evt, func, false);
	} else if (obj.attachEvent) {
		obj.attachEvent('on' + evt, func);
	}
}

function handleMouseOutOfTopBounds(evt, onMouseOut: () => void) {
	const event = evt ? evt : window.event;
	const from = event.relatedTarget || event.toElement;

	if ((!from || from.nodeName == 'HTML') && event.clientY <= 5) {
		onMouseOut?.();
	}
}

/**
 * Hook to track tab close intent - adds an eventListener to check if mouse moved out of window top(clientY <=1)
 * @param onMouseOut function to be called when mouse moves out of window top
 * @param isDesktop
 */
const useTrackTabCloseIntent = (onMouseOut?: () => void, isDesktop?) => {
	useEffect(() => {
		if (typeof window === 'undefined' || !isDesktop) {
			return;
		}

		addEvent(document, 'mouseout', event =>
			handleMouseOutOfTopBounds(event, onMouseOut),
		);

		return () =>
			document.removeEventListener('mouseout', event =>
				handleMouseOutOfTopBounds(event, onMouseOut),
			);
	}, []);
};

export default useTrackTabCloseIntent;
