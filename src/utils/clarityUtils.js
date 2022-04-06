export const pushHSIDToClarity = hsid => {
	const maxCount = 3;
	let counter = 0;
	const interval = window.setInterval(() => {
		if (window.clarity !== undefined) {
			window.clarity('identify', hsid);
			window.clearInterval(interval);
		}
		if (counter >= maxCount) window.clearInterval(interval);
		counter++;
	}, 1000);
};
