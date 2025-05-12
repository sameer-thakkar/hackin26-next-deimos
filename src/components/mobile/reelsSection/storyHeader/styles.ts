import { sva } from '@headout/pixie/css';

export const storyHeaderStyles = sva({
	slots: ['headerContainer', 'backButton'],
	base: {
		headerContainer: {
			width: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'end',
			zIndex: '10',
			padding: '1rem',
			background:
				'linear-gradient(0deg, rgba(17, 17, 17, 0) 0%, rgba(17, 17, 17, 0.75) 100%)',
		},
		backButton: {
			background: 'none',
			border: 'none',
			cursor: 'pointer',
			padding: '0',
			width: '[20px]',
			height: '[40px]',
			zIndex: '11',
		},
	},
});
