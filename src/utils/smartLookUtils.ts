import { isServer } from './envUtils';
import { getSmartLookKey } from './keyUtils';

/** Keep in this util (not the React component) to avoid analytics ↔ store circular imports. */
export const identifySmartLookUser = (userTraits: {
	email?: string;
	userId?: string;
	name?: string;
	emailId?: string;
}) => {
	if (
		!isServer() &&
		(window as any).smartlook &&
		(window as any).smartlook.identify &&
		userTraits.email &&
		userTraits.userId
	) {
		(window as any)?.smartlook?.identify(userTraits.userId, {
			displayName: userTraits.name,
			email: userTraits.email,
			userTraits,
		});
	}
};

export const getSmartLookUrl = () => {
	if (isServer()) {
		return null;
	}
	return (
		window &&
		(window as any).smartlook &&
		(window as any)?.smartlook?.playUrl
	);
};

const initializeSmartLook = () => {
	const smartLookKey = getSmartLookKey();
	const script = document.createElement('script');
	script.innerHTML = `window.smartlook||(function(d) {var o=smartlook=function(){ o.api.push(arguments)},h=d.getElementsByTagName('head')[0];var c=d.createElement('script');o.api=new Array();c.async=true;c.type='text/javascript';c.charset='utf-8';c.src='https://rec.smartlook.com/recorder.js';h.appendChild(c);})(document);smartlook('init', '${smartLookKey}');`;
	script.type = 'text/javascript';
	document.head.appendChild(script);
};
