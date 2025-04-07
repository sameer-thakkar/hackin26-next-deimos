import { sva } from '@headout/pixie/css';

export const messageCardStyles = sva({
	slots: ['wrapper', 'profileWrapper', 'profileImg', 'messageContent'],
	base: {
		wrapper: {
			width: '[261px]',
			height: 'max-content',
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			gap: 'space.4',
			border: '[1px solid token(colors.core.grey.200)]',
			padding:
				'[token(spacing.space.10) token(spacing.space.12) token(spacing.space.12) token(spacing.space.12)]',
			borderRadius: 'radius.12',
			backgroundColor: 'white',
			position: 'relative',
		},
		profileWrapper: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.6',
		},
		profileImg: {
			width: '[1.25rem]',
			height: '[1.25rem]',
			objectFit: 'fill',
			borderRadius: 'radius.50p',
		},
		messageContent: {
			'& b': {
				fontWeight: 'font.weight.500',
			},
		},
	},
});
