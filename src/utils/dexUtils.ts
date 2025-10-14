export const DEX_REDEMPTION_INSTRUCTIONS = [
	{
		id: 'english-only',
		label: 'English only',
		icon: 'https://cdn-imgix-open.headout.com/dex-assets/inserts/english.png',
	},
	{
		id: 'iphone-required',
		label: 'iPhone exclusive',
		icon: 'https://cdn-imgix-open.headout.com/dex-assets/inserts/iphone-only.png',
	},
	{
		id: 'bring-headphones',
		label: 'Bring headphones',
		icon: 'https://cdn-imgix-open.headout.com/dex-assets/inserts/bring-headphones.png',
	},
];

export const HEADPHONE_IMAGE =
	'https://cdn-imgix-open.headout.com/dex-assets/inserts/headphone.png';

export const generateDexShareMessage = (
	venueTitle: string,
	dexUrl: string,
	redemptionCode: string,
): string => {
	return `Hey! 👋 Join me in an immersive audio tour of ${venueTitle} with Dex.
	
	Download the app and use my invite code to get started:
	📱 ${dexUrl}
	🔑 Invite code: ${redemptionCode}
	
	See you inside the tour! 🎧✨`;
};
