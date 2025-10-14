import { sva } from '@headout/pixie/css';

export const dexVariantInsertStyles = sva({
	slots: ['container', 'title', 'logoContainer', 'logo'],
	base: {
		container: {
			background:
				'linear-gradient(180deg, #FFF2F8 0%, rgba(255, 242, 248, 0) 100%)',
			padding: 'space.12',
			marginBottom: 'space.8',
			borderTop: '1px solid',
			borderColor: 'semantic.dividers.dark',
			minHeight: '62px',
		},
		title: {
			background: 'linear-gradient(90deg, #FF007A 0%, #FF6633 100%)',

			// @ts-expect-error - backgroundClip is not supported in eevee
			backgroundClip: 'text',
			WebkitBackgroundClip: 'text',
			paddingBottom: 'space.6',
			position: 'relative',
			overflow: 'hidden',

			'&::before': {
				content: '""',
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '100%',
				background:
					'linear-gradient(90deg, transparent 0%, transparent 30%, rgba(255, 255, 255, 0.5) 50%, transparent 70%, transparent 100%)',
				backgroundSize: '200% 100%',
				animation: 'shimmer 4s infinite linear reverse',
			},
		},
		logoContainer: {
			display: 'flex',
			flexDirection: 'row',
			gap: 'space.6',
			alignItems: 'center',
		},
		logo: {
			height: '10px',
			width: 'auto',
			marginTop: 'space.2',
		},
	},
});
