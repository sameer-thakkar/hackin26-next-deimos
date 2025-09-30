import { sva } from '@headout/pixie/css';

export const downloadAppSectionStyles = sva({
	slots: [
		'container',
		'background',
		'appDetails',
		'appDetailsContent',
		'sectionTitle',
		'sectionSubtitle',
		'downloadLinks',
	],
	base: {
		container: {
			display: 'grid',
			borderRadius: '18px',
			overflow: 'hidden',
		},
		background: {
			gridArea: '1 / 1',
			height: 'auto',
			objectFit: 'cover',
			width: '100%',
		},
		appDetails: {
			gridArea: '1 / 1',
			display: 'flex',
			flexDirection: 'column',
		},
		appDetailsContent: {
			display: 'flex',
			flexDirection: 'column',
		},
		sectionTitle: {
			color: 'semantic.text.grey.1',
			cursor: 'default',
		},
		sectionSubtitle: {
			cursor: 'default',
		},
		downloadLinks: {
			display: 'flex',
			gap: 'space.14',
			alignItems: 'center',
		},
	},
	variants: {
		mwebPagePadding: {
			'16px': {},
			'24px': {},
		},
		isMobile: {
			true: {
				background: {
					'@media (min-width: 768px) and (max-width: 1024px)': {
						width: '60%',
					},
				},
				appDetails: {
					gap: 'space.16',
					padding: '1.625rem 1.75rem',
					'@media (min-width: 768px) and (max-width: 1024px)': {
						padding:
							'token(spacing.space.40) token(spacing.space.48)',
					},
				},
				sectionTitle: {
					textStyle: 'heading.regular',
				},
				sectionSubtitle: {
					color: 'semantic.text.grey.1',
					textStyle: 'para.small',
				},
			},
			false: {
				container: {
					margin: '0 auto',
					minWidth: '70rem',
					maxWidth: '75rem',
				},
				background: {
					objectFit: 'contain',
				},
				appDetails: {
					gap: 'space.5',
					margin: 'auto 4.5rem',
					maxWidth: '32rem',
				},
				appDetailsContent: {
					gap: 'space.5',
				},
				sectionTitle: {
					textStyle: 'display.small',
				},
				sectionSubtitle: {
					color: 'semantic.text.grey.2',
					textStyle: 'para.large',
				},
				downloadLinks: {
					gap: 'space.14',
					alignItems: 'center',
				},
			},
		},
	},
	defaultVariants: {
		isMobile: true,
		mwebPagePadding: '24px',
	},
	compoundVariants: [
		{
			isMobile: true,
			mwebPagePadding: '16px',
			css: {
				container: {
					margin: '0 token(spacing.space.16) token(spacing.space.48)',
				},
			},
		},
		{
			isMobile: true,
			mwebPagePadding: '24px',
			css: {
				container: {
					margin: '0 token(spacing.space.24) token(spacing.space.48)',
				},
			},
		},
	],
});
