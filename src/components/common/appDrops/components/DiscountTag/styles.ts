import { css, sva } from '@headout/pixie/css';

export const discountTagRecipe = sva({
	slots: ['wrapper', 'tag', 'logo', 'text'],
	base: {
		wrapper: {
			position: 'absolute',
			top: '-space.10',
			left: '50%',
			transform: 'translateX(-50%)',
			zIndex: '2',

			'@media (min-width: 768px)': {
				position: 'static',
				transform: 'none',

				'&::before': {
					borderRight: 'transparent',
				},

				'&::after': {
					borderLeft: 'transparent',
				},
			},

			'@media (max-width: 768px)': {
				borderRadius:
					'0 0 token(spacing.space.8) token(spacing.space.8)',
				borderWidth: '0 token(spacing.space.1) token(spacing.space.1)',
				borderStyle: 'solid',
				borderColor: '#6B01341C',
				boxShadow:
					'0px 1px 16px 1px #6B01341A, 0px 1px 10px 0px #6B01340D',
			},

			'&::before': {
				content: '""',
				position: 'absolute',
				top: '0',
				left: '-space.10',
				width: '0',
				height: '0',
				borderTop: '10px solid transparent',
				borderRight: '10px solid rgba(142, 100, 120, 1)',
				borderBottom: '0',
				borderLeft: '0',
			},

			'&::after': {
				content: '""',
				position: 'absolute',
				top: '0',
				right: '-space.10',
				width: '0',
				height: '0',
				borderTop: '10px solid transparent',
				borderRight: '0',
				borderBottom: '0',
				borderLeft: '10px solid rgba(142, 100, 120, 1)',
			},
		},
		tag: {
			position: 'relative',
			zIndex: '1',
			display: 'flex',
			height: '[2.25rem]',
			gap: 'space.8',
			maxWidth: 'fit-content',
			minWidth: '[12.875rem]',
			alignItems: 'center',
			padding: '7.2px 9.6px',
			borderRadius: '0 0 token(spacing.space.8) token(spacing.space.8)',
			background:
				'radial-gradient(131.5% 140.11% at 49.79% 0.71%, #FFE5E5 0%, #FFFFFF 100%)',
			color: 'core.primary.white',

			'@media (min-width: 768px)': {
				borderRadius:
					'0 0 token(spacing.space.16) token(spacing.space.16)',
				background: 'transparent',
				height: '[1.875rem]',
				padding: '0',
			},
		},
		logo: {
			width: '[5rem]',
			height: '[1.375rem]',
			objectFit: 'contain',

			'@media (min-width: 768px)': {
				width: '[6.25rem]',
				height: '[1.875rem]',
			},
		},
		text: {
			paddingBottom: 'space.4',
		},
	},
	variants: {
		variant: {
			default: {},
			exitIntent: {
				logo: {
					width: '[6.25rem]',
					height: '[1.875rem]',
				},
			},
			dialog: {
				wrapper: {
					position: 'static',
					left: 'auto',
					top: 'auto',
					transform: 'none',

					'&::before': {
						display: 'none',
					},

					'&::after': {
						display: 'none',
					},
				},
				tag: {
					height: '[1.875rem]',
					padding: '(token(spacing.space.6) token(spacing.space.8))',
					borderRadius: 'radius.8',
					minWidth: 'auto',
				},
				logo: {
					width: '[6.25rem]',
					height: '[1.875rem]',
				},
			},
		},
	},
	defaultVariants: {
		variant: 'default',
	},
});

export const onText = css({
	textAlign: 'center',
	fontSize: '19px',
	fontWeight: 'font.weight.500',
	lineHeight: '24px',
	letterSpacing: '0px',
	marginBottom: 'space.8',

	'@media (max-width: 768px)': {
		textStyle: 'subheading.large !important',
		marginBottom: 'space.2',
	},
});

export const headerLogoContainer = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'flex-end',
	gap: 'space.8',
	height: '[20px]',
	'@media (max-width: 768px)': {
		gap: 'space.6',
	},
});
