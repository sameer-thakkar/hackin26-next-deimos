export const scaleIn = {
	from: {
		opacity: 0,
		transform: 'scale(0.95)',
	},
	to: {
		opacity: 1,
		transform: 'scale(1)',
	},
};

export const scaleOut = {
	from: {
		opacity: 1,
		transform: 'scale(1)',
	},
	to: {
		opacity: 0,
		transform: 'scale(0.95)',
	},
};

export const loadingDotsAnimation = {
	'0%': { opacity: '0.4', transform: 'scale(1, 1)' },
	'50%': { opacity: '1', transform: 'scale(1.2, 1.2)' },
	'100%': { opacity: '0.4', transform: 'scale(1, 1)' },
};
