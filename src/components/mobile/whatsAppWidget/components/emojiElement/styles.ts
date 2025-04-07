import { sva } from '@headout/pixie/css';

export const emojiElementStyles = sva({
	slots: ['emoji'],
	base: {
		emoji: {
			fontSize: 'font.size.10',
			lineHeight: '[12px]',
			width: '[0.75rem]',
			height: '[0.75rem]',
			transition:
				'opacity 200ms cubic-bezier(0.7, 0, 0.3, 1), transform 200ms cubic-bezier(0.7, 0, 0.3, 1)',
		},
	},
	variants: {
		isVisible: {
			true: {
				emoji: {
					opacity: 1,
					transform: 'scale(1)',
					position: 'relative',
				},
			},
			false: {
				emoji: {
					opacity: 0,
					transform: 'scale(0.8)',
					position: 'absolute',
				},
			},
		},
	},
});
