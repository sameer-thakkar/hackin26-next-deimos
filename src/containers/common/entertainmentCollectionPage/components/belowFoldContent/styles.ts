import { sva } from '@headout/pixie/css';

export const belowFoldContentStyles = sva({
	slots: [
		'root',
		'contentContainer',
		'blogsSectionContainer',
		'breadCrumbContainer',
		'thingsToDoSectionContainer',
		'belowFoldSections',
	],
	base: {
		root: {
			display: 'flex',
			flexDirection: 'column',
			width: '100%',
		},
		contentContainer: {
			maxWidth: '[75rem]',
			width: '100%',
			margin: '0 auto',
			padding: '[0]',
		},
		blogsSectionContainer: {
			maxWidth: '[75rem]',
			width: '100%',
			margin: '0 auto',
			paddingX: '[0]',
			paddingTop: 'space.64',
			paddingBottom: '[0]',
		},
		breadCrumbContainer: {
			marginBottom: 'space.48',
			paddingX: 'space.16',

			_desktop: {
				paddingX: '[0]',
				marginTop: 'space.48',
			},

			_mobile: {
				marginTop: '[36px]',
			},
		},
		thingsToDoSectionContainer: {
			marginTop: 'space.48',
		},
		belowFoldSections: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.48',

			'& > *:empty': {
				display: 'none',
			},

			_mobile: {
				gap: '[2.25rem]',
			},
		},
	},
});

export const blogsSectionOverrideStyles = sva({
	slots: ['root'],
	base: {
		root: {
			_mobile: {
				paddingTop: '[0]',
				paddingBottom: 'space.32',
			},
		},
	},
}).raw();
