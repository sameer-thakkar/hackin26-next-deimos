import { css, sva } from '@headout/pixie/css';

export const aiItineraryWidgetStyles = sva({
	slots: [
		'container',
		'sectionTitle',
		'titleDecoration',
		'inputBox',
		'input',
		'prompt',
		'slidesWrapper',
		'slide',
		'modal',
		'toastWrapper',
		'toastIcon',
	],
	base: {
		container: {
			paddingY: 'space.20',
			marginBottom: 'space.48',
			background: 'semantic.surface.light.oceanblue',
			position: 'relative',
			// z index is set to 0 to ensure that gradial background is visible properly behind the widget
			zIndex: '[0]',
			overflow: 'hidden',
			_before: {
				content: '""',
				position: 'absolute',
				left: '[-54px]',
				top: '-space.96',
				width: '[315px]',
				height: '[221px]',
				filter: '[blur(37px)]',
				borderRadius: '50%',
				backdropFilter: '[blur(74px)]',
				background: '#F4FDFFCC',
				zIndex: '[-1]',
			},
			_after: {
				content: '""',
				position: 'absolute',
				left: '[186px]',
				top: '-space.16',
				width: '[315px]',
				height: '[221px]',
				filter: '[blur(37px)]',
				borderRadius: '50%',
				backdropFilter: '[blur(74px)]',
				background: '#E2FFEB66',
				zIndex: '[-1]',
			},
		},
		sectionTitle: {
			display: 'flex',
			textWrap: 'nowrap',
		},
		titleDecoration: {
			margin: 'token(spacing.space.8) 0 0 token(spacing.space.4)',
		},
		inputBox: {
			display: 'flex',
			justifyContent: 'space-between',
			columnGap: 'space.8',
			border: '[1px solid transparent]',
			background:
				'linear-gradient(white, white) padding-box, linear-gradient(199.86deg, #A8F0FF 5.38%, #B3DEFF 30.57%, #D9F8FF 37.53%, #B3DEFF 50.75%, #A4F0FF 90.64%) border-box',
			backgroundOrigin: 'border-box',
			borderRadius: 'radius.12',
			padding: 'space.10',
			marginX: 'space.16',
			marginY: 'space.12',
		},
		input: {
			caretColor: 'core.oceanblue.900',
			flex: 1,
			textStyle: 'ui.label.large.heavy',
			minWidth: 0,
			color: 'core.grey.900',
			background: 'none',
			// line height is set to 22px explicitely to override the input text getting clipped out
			lineHeight: '[22px]',
			_focus: {
				outline: 'none',
			},
			'&:focus::placeholder': {
				opacity: 'opacity.0',
			},
			_placeholder: {
				color: 'core.grey.600 !important',
			},
		},
		prompt: {
			textStyle: 'ui.label.regular',
			padding: 'space.8',
			color: 'core.grey.900',
			borderRadius: 'radius.8',
			whiteSpace: 'nowrap',
			backgroundColor: 'core.primary.white',
			borderBottom: '[4px solid #C5E4EB]',
			transition: 'transform 200ms cubic-bezier(0.7, 0, 0.3, 1)',
			_active: {
				transform: 'scale(0.98)',
			},
		},
		slidesWrapper: {
			transitionTimingFunction: 'cubic-bezier(0, 0, 1, 1) !important',
		},
		slide: {
			width: 'fit-content !important',
		},
		modal: {
			display: 'flex',
			flexDirection: 'column',
			rowGap: 'space.8',
			'& h1': {
				textStyle: 'heading.large',
				color: 'core.grey.800',
				marginBottom: 'space.16',
			},
			'& h2': {
				textStyle: 'heading.medium',
				color: 'core.grey.800',
			},
			'& h3': {
				textStyle: 'heading.regular',
				color: 'core.grey.800',
			},
			'& h4': {
				textStyle: 'heading.small',
				color: 'core.grey.800',
			},
			'& *': {
				textStyle: 'para.medium',
				color: 'core.grey.900',
			},
		},
		toastWrapper: {
			position: 'relative',
			// z index is set to 100004 to ensure that the toast is visible above the notify component
			zIndex: '[100004]',
		},
		toastIcon: {
			color: 'core.warningred.600',
		},
	},
});

export const searchButtonOverrideStyles = css.raw({
	textStyle: 'ui.label.medium.heavy',
	padding: 'token(spacing.space.8) token(spacing.space.12)',
	backgroundColor: 'core.grey.900',
	transition: 'transform 200ms cubic-bezier(0.7, 0, 0.3, 1)',
	border: '[1px solid transparent !important]',
	textWrap: 'nowrap',
	_disabled: {
		background: 'core.grey.400',
		border: '[1px solid token(colors.core.grey.500) !important]',
	},
	_active: {
		transform: 'scale(0.98)',
	},
	'& span': {
		textStyle: 'ui.label.medium.heavy',
	},
});
