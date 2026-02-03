import { sva } from '@headout/pixie/css';

export const loginEmailSentStyles = sva({
	slots: ['container', 'imageContainer', 'title', 'subtitle'],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			textAlign: 'center',
		},
		imageContainer: {
			width: '100%',
			height: '100%',
			marginBottom: 'space.24',
			paddingX: 'space.16',
			_mobile: {
				width: '100%',
				height: 'auto',
				marginBottom: 'space.24',
			},
		},
		title: {
			textStyle: 'heading.medium',
			color: 'semantic.text.grey.1',
			_mobile: {
				textStyle: 'heading.regular',
			},
		},
		subtitle: {
			textStyle: 'para.medium',
			color: 'semantic.text.grey.2',
			fontWeight: 'font.weight.300',
			_mobile: {
				textStyle: 'para.regular',
			},
		},
	},
});
