import { sva } from '@headout/pixie/css';

export const emojiRevealStyles = sva({
	slots: ['wrapper'],
	base: {
		wrapper: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.6',
			padding: '[token(spacing.space.10) token(spacing.space.5)]',
			borderRadius: '[100px]',
			backgroundColor: 'semantic.text.white',
			border: '[1px solid token(colors.core.grey.200)]',
			overflow: 'hidden',
			position: 'absolute',
			bottom: '-space.14',
			left: 'space.12',
			width: 'max-content',
			height: '[22px]',
			transition: 'all 200ms cubic-bezier(0.7, 0, 0.3, 1)',
			paddingX: 'space.5',
		},
	},
});
