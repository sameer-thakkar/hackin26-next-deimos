import { sva } from '@headout/pixie/css';

export const campaignBannerStyles = sva({
	slots: [
		'container',
		'countdownContainer',
		'countdownLabel',
		'detailsContainer',
		'discountIllustration',
		'discountDetailsContainer',
		'discountDetailsText',
		'discountSubText',
		'discountHighlightText',
		'signInToClaimButton',
	],
	base: {
		container: {
			padding: 'space.10',
			marginStart: 'space.16',
			marginEnd: 'space.16',
			marginBlockEnd: 'space.32',
			marginTop: '-space.16',
			borderRadius: 'radius.16',
			background:
				'linear-gradient(90.17deg, #024F00 3.42%, #54AB46 33.9%, #309352 69.47%, #39903C 92.1%)',
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.8',
			_active: {
				transform: 'scale(0.95)',
				transition: 'transform 150ms ease-in-out',
			},
		},
		countdownContainer: {
			display: 'flex',
			alignItems: 'center',
			gap: 'space.4',
		},
		countdownLabel: {
			textStyle: 'ui.label.small.heavy',
			color: 'semantic.text.white',
		},
		detailsContainer: {
			position: 'relative',
		},
		discountIllustration: {
			position: 'absolute',
			bottom: '0',
			end: '0',
		},
		discountDetailsContainer: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.6',
			position: 'absolute',
			top: 'space.12',
			start: 'space.16',
		},
		discountDetailsText: {
			textStyle: 'heading.regular',
			color: 'semantic.text.grey.1',
		},
		discountSubText: {
			textStyle: 'ui.label.small',
			color: 'semantic.text.grey.2',
		},
		discountHighlightText: {
			color: 'semantic.text.positive',
			textStyle: 'heading.regular',
		},
		signInToClaimButton: {
			position: 'absolute',
			bottom: 'space.12',
			start: 'space.16',
		},
	},
	variants: {
		mystery: {
			true: {
				discountDetailsContainer: {
					end: 'space.12',
				},
			},
		},
	},
	defaultVariants: {
		mystery: false,
	},
});
