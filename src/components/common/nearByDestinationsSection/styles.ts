import { cva } from '@headout/pixie/css';

export const nearByDestinationsSectionStyles = cva({
	base: {
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'center',
	},
	variants: {
		isDesktop: {
			true: {
				maxWidth: '75rem',
				minWidth: '63.5rem',
				marginTop: 'space.64',
			},
			false: {
				width: '100vw',
				marginTop: 'space.24',
				marginBottom: 'space.8',
			},
		},
	},
});
