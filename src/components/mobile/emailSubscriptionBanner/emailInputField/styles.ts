import { sva } from '@headout/pixie/css';

export const inputFieldStyles = sva({
	slots: ['container', 'label', 'input', 'error', 'button', 'success'],
	base: {
		container: {
			display: 'flex',
			flexDirection: 'column',
			position: 'relative',
		},
		label: {
			textStyle: 'Semantics/Para/Small',
			color: 'semantic.text.white',
			marginBottom: 'space.6',
		},
		input: {
			textStyle: 'Semantics/UI Label/Medium',
			color: 'semantic.text.grey.300',
			paddingInline: 'space.12',
			paddingBlock: 'space.16',
			width: '100%',
			height: '[3.5rem]',
			borderRadius: 'radius.8',
			overflow: 'hidden',
			marginBlockEnd: 'space.4',
			'&.error-outline': {
				outline: '1px solid',
				outlineColor: 'semantic.border.destructive',
			},
		},
		error: {
			textStyle: 'Semantics/UI Label/Small',
			color: 'core.warningred.300',
			width: '100%',
		},
		success: {
			textStyle: 'Semantics/UI Label/Small',
			color: 'semantic.text.white',
			width: '100%',
			display: 'flex',
			justifyContent: 'flex-start',
			alignItems: 'center',
			columnGap: '3px',
		},
		button: {
			position: 'absolute',
			right: '0',
			top: '0',
			width: '[76px]',
			height: '[3.5rem]',
			backgroundColor: 'colorPalette.translucent !important',
			border: 'none !important',
			paddingInlineStart: 'space.8',
			paddingInlineEnd: 'space.16',
			paddingBlock: 'space.18',
			alignItems: 'center',
		},
	},
});
