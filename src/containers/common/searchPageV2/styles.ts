import { cva, sva } from '@headout/pixie/css';

export const searchPageV2Styles = sva({
	slots: ['root', 'heading', 'sections', 'prefilledBar', 'zone'],
	base: {
		root: {
			width: '[100%]',
			paddingBottom: 'space.40',
			_desktop: {
				paddingInline: '[0]',
				paddingTop: 'space.24',
				paddingBottom: 'space.48',
			},
		},
		heading: {
			width: '[100%]',
			maxWidth: '[75rem]',
			marginInline: 'auto!',
			textStyle: 'heading.large',
			marginBottom: 'space.4',
			color: 'semantic.text.grey.1',
			_mobile: {
				marginBottom: 'unset',
				textStyle: 'heading.regular',
				paddingInline: 'space.16',
			},
		},
		sections: {
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.64',
			_desktop: {
				gap: 'space.80',
			},
			_mobile: {
				paddingBottom: 'space.48',
			},
		},
		prefilledBar: {
			width: '[100%]',
			maxWidth: '[75rem]',
			marginInline: 'auto',
			_mobile: {
				paddingInline: 'space.16',
			},
		},
		zone: {
			width: '[100%]',
			maxWidth: '[75rem]',
			marginInline: 'auto',
		},
	},
});

export const cancellationDescriptorLabelStyle = cva({
	base: {
		textStyle: 'ui.label.regular.heavy!',
	},
	variants: {
		productCardType: {
			mini: {
				_mobile: {
					textStyle: 'ui.label.small.heavy!',
				},
			},
			regular: {
				_mobile: {
					textStyle: 'ui.label.small.regular!',
				},
			},
		},
	},
});
