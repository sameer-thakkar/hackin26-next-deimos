import { css } from '@headout/pixie/css';

export const flexibleCancellationContainer = css({
	display: 'flex',
	gap: 'space.12',
});

export const toggleContainerStyles = css({
	padding: 'space.16 !important',
	borderBottom: '6px solid #f8f8f8',

	display: 'flex',
	gap: 'space.16',
	justifyContent: 'space-between',

	'& span': {
		marginTop: '0.125rem',
		alignSelf: 'start',
	},

	'& img': {
		alignSelf: 'start',
	},

	'@media (min-width: 768px)': {
		marginTop: '3.5rem',
		marginBottom: '-space.16',
		border: '1px solid',
		borderColor: 'semantic.dividers.dark',
		borderRadius: 'radius.6',
		gap: 'space.24',

		'& .checkbox': {
			marginTop: '0.125rem!',
		},
	},
});

export const infoButtonStyles = css({
	color: 'semantic.link.candy',
	display: 'inline',
});

export const infoPopupStyles = css({
	'& .core-modal-container': {
		background: 'rgba(0, 0, 0, 0.4)',
	},
	'& .core-modal-content': {
		minWidth: 'auto!',
		minHeight: 'auto!',
		borderRadius: 'radius.12',

		'& .modal-close-button': {
			margin: '0px',
		},
	},
});

export const flexContentStyles = {
	textContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.8',
	}),
	heading: css({
		fontSize: 'font.size.18',
		lineHeight: 'lh.24',
		letterSpacing: 'ls.0',
		fontWeight: 'font.weight.600',
		fontFamily: 'font.family.ht',

		'@media (max-width: 768px)': {
			fontSize: 'font.size.16 !important',
			lineHeight: 'lh.20',
			fontWeight: 'font.weight.500',
		},
	}),
	subheading: css({
		fontSize: 'font.size.14',
		lineHeight: 'lh.20',
		letterSpacing: 'ls.0',
		fontWeight: 'font.weight.300',
		fontFamily: 'font.family.ht',
	}),
};

export const flexiCancellationInfoModalContentStyles = css({
	minWidth: '49.5rem!',
	borderRadius: 'radius.12',
});

export const newToggleContainerStyles = css({
	backgroundColor: 'core.primary.white',
	borderRadius: 'radius.12',
	marginTop: 'space.64',

	'@media (max-width: 768px)': {
		marginTop: 'space.16',
		padding: 'space.16',
		borderBottom: '6px solid #F8F8F8',
	},
});

export const headerStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
	marginBottom: 'space.20',

	'@media (max-width: 768px)': {
		alignItems: 'center',
	},
});

export const headerTitleStyles = css({
	textStyle: 'heading.large',
	color: 'semantic.text.grey.2',

	'@media (max-width: 768px)': {
		textStyle: 'heading.regular',
	},
});

export const headoutProtectsStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.8',
	padding: 'space.8 space.12',
	backgroundColor: 'core.brand.purps.40',
	borderRadius: 'radius.20',
	color: 'core.primary.purps',
});

export const optionsContainerStyles = css({
	display: 'flex',
	gap: 'space.16',
	marginBottom: 'space.20',

	'@media (max-width: 768px)': {
		flexDirection: 'column',
		gap: '0',
	},
});

export const optionCardStyles = css({
	flex: 1,
	padding: 'space.16',
	border: '1px solid',
	borderColor: 'semantic.dividers.primary',
	borderRadius: 'radius.12',
	backgroundColor: 'core.primary.white',
	cursor: 'pointer',
	transition: 'all 0.2s ease-in-out',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: 'space.16',

	'@media (max-width: 768px)': {
		borderTopRightRadius: '0',
		borderTopLeftRadius: '0',
		padding: 'space.12',
	},
});

export const refundGuaranteedCardStyles = css({
	flex: 1,
	padding: 'space.16',
	border: '1px solid',
	borderColor: 'semantic.dividers.primary',
	borderRadius: 'radius.12',
	backgroundColor: 'core.primary.white',
	cursor: 'pointer',
	transition: 'all 0.2s ease-in-out',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: 'space.16',

	'@media (min-width: 768px)': {
		minWidth: '420px',
	},

	'@media (max-width: 768px)': {
		borderBottom: '0',
		borderBottomRightRadius: '0',
		borderBottomLeftRadius: '0',
		padding: 'space.12',
	},
});

export const disabledRefundGuaranteedCardStyles = css({
	flex: 1,
	padding: 'space.16',
	border: '1px solid',
	borderColor: 'semantic.dividers.light',
	borderRadius: 'radius.12',
	backgroundColor: 'semantic.background.grey.1',
	cursor: 'not-allowed',
	transition: 'all 0.2s ease-in-out',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: 'space.16',
	opacity: 0.6,

	'@media (min-width: 768px)': {
		minWidth: '420px',
	},

	'@media (max-width: 768px)': {
		borderBottom: '0',
		borderBottomRightRadius: '0',
		borderBottomLeftRadius: '0',
		padding: 'space.12',
	},
});

export const radioButtonStyles = css({
	width: '20px',
	height: '20px',
	borderRadius: '50%',
	border: '2px solid',
	borderColor: 'semantic.dividers.dark',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,
	marginTop: '2px',
});

export const selectedRadioButtonStyles = css({
	borderColor: 'core.primary.purps',
	backgroundColor: 'core.primary.purps',

	'&::after': {
		content: '""',
		width: '8px',
		height: '8px',
		borderRadius: '50%',
		backgroundColor: 'core.primary.white',
	},
});

export const disabledRadioButtonStyles = css({
	width: '20px',
	height: '20px',
	borderRadius: '50%',
	border: '2px solid',
	borderColor: 'semantic.dividers.light',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,
	marginTop: '2px',
	opacity: 0.4,
});

export const optionTitleStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	marginBottom: 'space.8',
});

export const noRefundTitleStyles = css({
	marginBottom: 'space.2 !important',
});

export const optionTitleTextStyles = css({
	textStyle: 'heading.regular',
	color: 'semantic.text.grey.2',

	'@media (max-width: 768px)': {
		textStyle: 'heading.small',
	},
});

export const optionContentStyles = css({
	display: 'flex',
	flexDirection: 'column',
	flex: 1,
	height: '100%',
	justifyContent: 'space-between',
});

export const safeChoiceTagStyles = css({
	padding: '3px 6px',
	backgroundColor: 'core.okaygreen.100',
	color: 'core.okaygreen.700',
	borderRadius: 'radius.12',
	textStyle: 'ui.label.regular.heavy',

	'@media (max-width: 768px)': {
		padding: 'spacing.space.4 spacing.space.8',
		textStyle: 'ui.label.small.heavy',
	},
});

export const priceAmountSubtextStyles = css({
	textStyle: 'ui.label.extraSmall',
	color: 'semantic.text.grey.3',
});

export const optionDetailsStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
	marginBottom: 'space.16',
});

export const noRefundDetailsStyles = css({
	textStyle: 'para.regular',
	color: 'semantic.text.grey.3',

	'@media (max-width: 768px)': {
		textStyle: 'para.small',
	},
});

export const detailItemStyles = css({
	display: 'flex',
	alignItems: 'flex-start',
	gap: 'space.8',
	textStyle: 'ui.label.regular',
	color: 'semantic.text.grey.3',

	'@media (max-width: 768px)': {
		textStyle: 'ui.label.small',
	},
});

export const detailIconStyles = css({
	width: '16px',
	height: '16px',
	minWidth: '16px',
	marginTop: '2px',
});

export const knowMoreLinkStyles = css({
	color: 'semantic.text.grey.2',
	textDecoration: 'underline',
	cursor: 'pointer',
	textAlign: 'left',
	textStyle: 'ui.label.underline.regular.heavy',
	width: 'fit-content',

	'&:hover': {
		color: 'core.brand.purps.700',
	},

	'@media (max-width: 768px)': {
		textStyle: 'ui.label.underline.small.heavy',
	},
});

export const optionPriceStyles = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'flex-end',
	gap: 'space.4',
});

export const priceAmountStyles = css({
	textStyle: 'heading.regular',
	color: 'semantic.text.grey.2',
});

export const socialProofStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.4',
	'@media (max-width: 768px)': {
		display: 'none',
	},
});

export const refundGuaranteedCardFadedStyles = css({
	flex: 1,
	padding: 'space.16',
	border: '1px solid',
	borderColor: 'semantic.dividers.primary',
	borderRadius: 'radius.12',
	backgroundColor: 'core.primary.white',
	cursor: 'pointer',
	transition: 'all 0.2s ease-in-out',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: 'space.16',
	opacity: 0.5,

	'@media (min-width: 768px)': {
		minWidth: '420px',
	},

	'@media (max-width: 768px)': {
		borderBottom: '0',
		borderBottomRightRadius: '0',
		borderBottomLeftRadius: '0',
		padding: 'space.12',
	},
});

export const socialProofFadedStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.4',
	opacity: 0.5,
	'@media (max-width: 768px)': {
		display: 'none',
	},
});

export const optionCardFadedStyles = css({
	flex: 1,
	padding: 'space.16',
	border: '1px solid',
	borderColor: 'semantic.dividers.primary',
	borderRadius: 'radius.12',
	backgroundColor: 'core.primary.white',
	cursor: 'pointer',
	transition: 'all 0.2s ease-in-out',
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: 'space.16',
	opacity: 0.5,

	'@media (max-width: 768px)': {
		borderTopRightRadius: '0',
		borderTopLeftRadius: '0',
		padding: 'space.12',
	},
});

export const avatarGroupStyles = css({
	display: 'flex',
	alignItems: 'center',
});

export const headerSubtitleStyles = css({
	textStyle: 'subheading.small',
	color: 'core.joymustard.800',

	'@media (max-width: 768px)': {
		textStyle: 'para.extraSmall',
	},
});

export const headerSubtitleContainer = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.4',
	color: 'core.joymustard.800',
	marginTop: 'space.4',

	'@media (max-width: 768px)': {
		marginTop: 'space.2',
	},
});
