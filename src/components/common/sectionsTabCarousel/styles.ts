import { css, cva } from '@headout/pixie/css';

export const sectionsTabCarouselContainerStyles = cva({
	base: {
		display: 'flex',
		position: 'sticky',
		background: 'var(--carousel-bg, token(colors.core.primary.white))',
		// z-index 6: above main content (1–5) when sticky, below modals/overlays (100+)
		zIndex: 6,
		willChange: 'transform',
	},

	variants: {
		isMobile: {
			true: {
				overflowX: 'scroll',
				margin: 'token(spacing.space.6) 0',
				padding: 'token(spacing.space.12)',
				gap: 'space.8',
				top: 'space.56',
				// z-index 99: above mobile header/nav when sticky, below full-screen overlays
				zIndex: 99,

				'&::-webkit-scrollbar': {
					width: 0,
					height: 0,
				},
			},
			false: {
				width: '100%',
				margin: 'token(spacing.space.32) auto token(spacing.space.24)',
				padding: 'token(spacing.space.16) 0',
				top: 'space.128',

				'& .cities-card-list': {
					width: '[75rem]',
					margin: '0 auto',
				},

				'& .prev-button-wrapper, & .next-button-wrapper': {
					top: '[1.375rem]',
					height: '[2.5rem]',
					width: '[2rem]',
					background:
						'var(--carousel-bg, token(colors.core.primary.white))',
					position: 'absolute',
				},

				'& .prev-button-wrapper': {
					left: 0,
				},

				'& .next-button-wrapper': {
					right: 0,
				},

				'& .arrow-button': {
					width: '[2rem]',
					height: '[2rem]',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					marginTop: '[-1rem]',

					'& svg': {
						width: '[0.75rem]',
						height: '[0.75rem]',
					},
				},

				'& .arrow-button-list': {
					width: '100%',
					transform: 'none',
				},
			},
		},
		isOnCollectionsPage: {
			true: {},
			false: {},
		},
		isSticking: {
			true: {
				boxShadow: 'shadow.level.1',
			},
			false: {},
		},
		isHidden: {
			true: {
				opacity: 0,
				transform: 'translateY(-100%)',
				transition: 'opacity 0.3s ease-out, transform 0.3s ease-out',
				pointerEvents: 'none',
			},
			false: {},
		},
	},

	compoundVariants: [
		{
			isMobile: true,
			isOnCollectionsPage: true,
			css: {
				padding: 'token(spacing.space.12) token(spacing.space.20)',
			},
		},
		{
			isMobile: true,
			isSticking: true,
			css: {
				borderBottom:
					'1px solid token(colors.semantic.dividers.primary)',
			},
		},
		{
			isMobile: false,
			isOnCollectionsPage: true,
			css: {
				width: '100vw',
				marginLeft: 'calc((100vw - 75rem) / -2)',
			},
		},
	],
});

export const sectionsListItemStyles = css({
	marginRight: 'space.12',

	'&:last-child': {
		marginRight: 0,
	},
});

export const sectionCardButtonStyles = cva({
	base: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		background: 'var(--carousel-bg, token(colors.core.primary.white))',
		cursor: 'pointer',

		'& .sub-category-name': {
			whiteSpace: 'nowrap',
		},

		'@media(hover: hover) and (pointer: fine)': {
			'&:hover': {
				background: 'core.purps.20',
				border: '1px solid token(colors.core.purps.20)',

				'& .sub-category-name': {
					color: 'core.primary.purps',
				},

				'& .sub-category-icon-wrapper': {
					backgroundColor: 'core.primary.purps',
				},

				'& .sub-category-icon': {
					filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
				},

				'& svg': {
					filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
				},
			},
		},
	},

	variants: {
		isMobile: {
			true: {
				padding: 'token(spacing.space.8) token(spacing.space.12)',
				borderRadius: 'radius.4',
				margin: '0 token(spacing.space.4)',
				border: '1px solid token(colors.semantic.dividers.primary)',

				'& .sub-category-name': {
					color: 'semantic.text.grey.2',
					textStyle: 'ui.label.medium',
				},
			},
			false: {
				padding: 'token(spacing.space.12) token(spacing.space.16)',
				borderRadius: 'radius.8',
				border: '1px solid token(colors.semantic.dividers.dark)',

				'& .sub-category-name': {
					color: 'semantic.text.grey.2',
					textStyle: 'ui.label.large',
				},
			},
		},
		hasSectionIcon: {
			true: {
				gap: 'space.8',

				'@media(hover: hover) and (pointer: fine)': {
					'&:hover': {
						'& svg': {
							filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
						},
					},
				},
			},
			false: {
				gap: 0,
			},
		},
		isSelected: {
			true: {
				background: 'core.purps.20',
				border: '1px solid token(colors.core.purps.20)',

				'& .sub-category-name': {
					color: 'core.primary.purps',
				},

				'& .sub-category-icon-wrapper': {
					backgroundColor: 'core.primary.purps',
				},

				'& .sub-category-icon': {
					filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
				},

				'& svg': {
					filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
				},
			},
			false: {},
		},
	},

	compoundVariants: [
		{
			hasSectionIcon: true,
			isSelected: true,
			css: {
				'& svg': {
					filter: 'invert(21%) sepia() saturate(10000%) hue-rotate(275deg) brightness(86%) contrast(100%) !important',
				},
			},
		},
	],
});
