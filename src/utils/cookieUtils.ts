export const getCookie = (cname: any) => {
	const cookie = document.cookie;
	const cnameCookie = cookie
		? cookie
				.split(';')
				.filter(entry => entry.split('=')[0].trim() === cname)[0]
		: null;
	return cnameCookie ? cnameCookie.split('=')[1].trim() : null;
};
