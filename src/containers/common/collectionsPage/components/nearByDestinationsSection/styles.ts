import { css } from '@headout/pixie/css';

export const nearByDestinationsSectionStyles = css({
	base: {
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'center',

		_desktop: {
			maxWidth: '[75rem]',
			minWidth: '[63.5rem]',
			marginBottom: '[space.48]',
			marginX: '[auto]',
		},

		_mobile: {
			width: '[100vw]',
			marginBottom: '[space.8]',
		},
	},
});
