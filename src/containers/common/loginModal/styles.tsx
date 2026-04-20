import { css } from '@headout/pixie/css';

/**
 * Content styles — applied via espeon Modal's contentClassName.
 * Replaces .core-modal-content from old LoginModalWrapper.
 */
export const contentBaseStyles = css({
	cursor: 'initial',
	width: '[28.5rem]!',
	_mobile: {
		top: 'auto!',
		bottom: '[0]!',
		width: '[100%]!',
		translate: '[0 50%]!',
		borderBottomRadius: 0,
	},
});

export const loginModalHeaderStyles = css({
	border: 'none!',
	paddingBottom: 0,
	paddingInline: 'space.24',
});

/**
 * Common divider styles shared between desktop and mobile layouts.
 */
const loginModalDividerStyles = {
	gridArea: 'divider',
	marginBlock: 'space.32',
	color: 'token(colors.core.grey.700)',
	display: 'flex',
	alignItems: 'center',
	textTransform: 'uppercase',
	textStyle: 'ui.label.small.heavy',
	_before: {
		content: '""',
		flexGrow: 1,
		backgroundColor: 'token(colors.core.grey.300)',
		height: '[1px]',
		marginTop: 'space.2',
		marginRight: 'space.5',
	},
	_after: {
		content: '""',
		flexGrow: 1,
		backgroundColor: 'token(colors.core.grey.300)',
		height: '[1px]',
		marginTop: 'space.2',
		marginLeft: 'space.5',
	},
} as const;

/**
 * .login-modal container — desktop: grid layout, mobile: flex column.
 */
const loginModalDesktopStyles = css({
	display: 'grid',
	padding: 'space.24',
	gridTemplate:
		"'title close' 'subtitle close' 'oauth-login oauth-login' 'divider divider' 'email-login email-login' / auto min-content",
	'& .login-modal-divider': loginModalDividerStyles,
	'& .email-login-box-wrapper': {
		gridArea: 'email-login',
	},
	'& .email-sent-svg': {
		height: '[2.5rem]',
		width: '[2.5rem]',
		marginBottom: 'space.10',
	},
});

const loginModalMobileStyles = css({
	height: '[100%]',
	padding: '0',
	display: 'flex',
	flexDirection: 'column',
	overflowY: 'hidden',
	position: 'relative',
	'& .email-login-box-wrapper': {
		display: 'grid',
		gridTemplateAreas: "'title' 'subtitle' 'field' 'cta'",
		gridTemplateRows: 'repeat(4, min-content)',
		height: '[100%]',
		paddingBottom: 'space.20',
		'& h3': {
			gridArea: 'title',
		},
		'& .input-field-validated-wrapper': {
			gridArea: 'field',
			'& input': {
				paddingBlock: 'space.10',
				paddingInline: '[0.3125rem]',
			},
		},
		'& p': {
			gridArea: 'subtitle',
			fontSize: '[0.75rem]',
		},
		'& .send-email-button': {
			gridArea: 'cta',
			height: 'fit-content',
			alignSelf: 'end',
			border: 'none',
			paddingBlock: 'space.10',
			'& span': {
				fontSize: '[0.875rem]',
				fontWeight: 'normal',
			},
			'&:focus': {
				outline: 0,
			},
		},
	},
	'& .login-modal-divider': loginModalDividerStyles,
	'& .email-sent-svg': {
		height: '[2.5rem]',
		width: '[2.5rem]',
		marginBottom: 'space.10',
	},
});

export const getLoginModalStyles = (isMobile: boolean) =>
	isMobile ? loginModalMobileStyles : loginModalDesktopStyles;

/**
 * Email sent wrapper
 */
export const getEmailSentWrapperStyles = (isMobile: boolean) =>
	isMobile
		? css({
				marginTop: 'space.32',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				height: '[calc(100% - 4rem)]',
				justifyContent: 'flex-start',
		  })
		: css({
				gridColumn: '1 / -1',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
		  });

/**
 * OAuth login wrapper (.login-wrapper)
 */
export const loginWrapperStyles = css({
	gridArea: 'oauth-login',
	marginTop: 'space.24',
	display: 'grid',
	'& .fb-login-button, & .google-login-button': {
		height: '[3rem]',
	},
});

/**
 * Mobile "continue browsing" button
 */
export const continueBrowsingStyles = css({
	width: '[100%]',
	height: '[3rem]',
	paddingBlock: 'space.12',
	paddingInline: 'space.16',
	marginTop: 'space.24',
	border: 'none',
	borderRadius: 'radius.16',
	background: 'core.grey.900',
	cursor: 'pointer',
	'& span': {
		color: 'core.primary.white',
		fontSize: '[1rem]',
		lineHeight: '[1.5rem]',
		fontWeight: 600,
	},
	'&:active': {
		opacity: 'opacity.80',
	},
});

/**
 * Subtitle
 */
export const subtitleStyles = css({
	textStyle: 'ui.label.medium',
	gridArea: 'subtitle',
	'@media (max-width: 768px)': {
		textStyle: 'ui.label.small',
	},
});

/**
 * DraggableBottomSheet header for mobile login
 */
export const bottomSheetHeaderStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: 'space.16',
	paddingInline: 'space.24',
	borderBottom: '1px solid',
	borderColor: 'core.grey.300',
	textStyle: 'heading.small',
});

export const closeButtonStyles = css({
	cursor: 'pointer',
	'& > svg > path': {
		stroke: 'core.grey.600',
	},
});

export const bottomSheetContentStyles = css({
	padding: 'space.16',
	paddingBottom: 'space.32',
	overflowY: 'auto',
});
