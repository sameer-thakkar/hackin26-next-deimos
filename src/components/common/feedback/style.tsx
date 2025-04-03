import { css as pixiecss } from '@headout/pixie/css';

export const mainContainerMobile = pixiecss({
	display: 'flex',
	flexDirection: 'column',
});
export const mainContainerDesktop = pixiecss({
	display: 'flex',
	flexDirection: 'row',
});
export const containerWithImageMobile = pixiecss({
	display: 'flex',
	width: '100%',
	height: 198,
});
export const containerWithImageDesktop = pixiecss({
	display: 'flex',
	width: 744,
	height: '100vh',
	paddingRight: 80,
});
export const container = pixiecss({
	paddingLeft: '16px',
	paddingRight: '16px',
});
export const containerGradient = pixiecss({
	height: 72,
	position: 'absolute',
	width: 744 - 80,
	background:
		'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 100%)',
});
export const containerDeskTop = pixiecss({
	height: 744,
});
export const imageContainer = pixiecss({
	height: '100%',
});
export const textHeading = pixiecss({
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/500',
	lineHeight: 'Font/Line Height/LH 20',
});
export const required = pixiecss({
	color: 'core.warningred.600',
	textStyle: 'Semantics/Para/Small',
});
export const inputField = pixiecss({
	height: '42px',
	borderRadius: '8px',
	marginTop: '8px',
	width: '100%',
	borderWidth: '1px',
	borderColor: 'core.grey.300',
	border: 'solid',
	paddingTop: '8px',
	paddingBottom: '8px',
	paddingLeft: '12px',
	paddingRight: '16px',
	textStyle: 'Semantics/UI Label/Regular',
	color: 'semantic.text.grey.1',
	_placeholder: {
		textStyle: 'Semantics/UI Label/Medium !important',
		color: 'semantic.text.disabled !important',
	},
	'textarea&': {
		height: '74px',
	},
	_focus: {
		backgroundColor: 'core.primary.white',
		outline: 'none',
	},
});
export const orText = pixiecss({
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
	color: 'semantic.text.grey.3',
	marginTop: 12,
	width: 25,
});
export const orTextDesktop = pixiecss({
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
	color: 'semantic.text.grey.3',
	marginTop: 42,
	width: 25,
});
export const customFileUpload = pixiecss({
	border: '1px solid',
	display: 'inline-block',
	padding: '12px 12px',
	cursor: 'pointer',
	width: '100%',
	height: 158,
	borderRadius: '8px',
	marginTop: '12px',
	borderColor: 'core.grey.300',
});
export const innerContainer = pixiecss({
	border: '1px dotted',
	borderColor: 'core.grey.400',
	width: '100%',
	height: 134,
	borderRadius: '4px',
});
export const innerContainerNoBorder = pixiecss({
	width: '100%',
	height: 134,
	border: '0px',
});
export const imageUploadText = pixiecss({
	textStyle: 'Semantics/UI Label/Medium',
	color: 'semantic.text.disabled',
});
export const imageSubtitles = pixiecss({
	textStyle: 'Semantics/UI Label/Small',
	color: 'semantic.text.disabled',
	marginTop: 4,
});
export const submitEnabled = pixiecss({
	borderRadius: '8px',
	border: 'none',
	color: '#fff',
	padding: '11px 68px 13px',
	cursor: 'pointer',
	margin: '16px 4px',
	width: '100%',
});
export const minimumText = pixiecss({
	textStyle: 'Semantics/Para/Small',
	color: 'semantic.text.disabled',
	marginTop: 8,
});

export const yourFeedbackText = pixiecss({
	textStyle: 'Semantics/Display/Large',
	color: 'core.oceanblue.900',
	width: 375,
	fontSize: 60,
	marginTop: 132,
	marginLeft: 118,
	position: 'absolute',
});

export const yourFeedbackTextMobile = pixiecss({
	textStyle: 'Semantics/Display/XS',
	color: 'core.oceanblue.900',
	width: 165,
	fontSize: 24,
	marginTop: 70,
	marginLeft: 16,
	position: 'absolute',
});
export const emailBookingContainerMobile = pixiecss({
	flexDirection: 'column',
	display: 'flex',
	marginTop: 24,
	justifyContent: 'space-between',
});
export const emailBookingContainerWeb = pixiecss({
	flexDirection: 'row',
	display: 'flex',
	marginTop: 24,
	justifyContent: 'space-between',
});
export const logoMobile = pixiecss({
	position: 'absolute',
	marginTop: 18,
	marginLeft: 16,
	height: 18,
	width: 112,
});
export const logoDesktop = pixiecss({
	position: 'absolute',
	marginTop: 18,
	marginLeft: 118,
	height: 24,
	width: 153,
});
export const inputEmailWidthMobile = pixiecss({
	width: '100%',
});
export const inputEmailWidthDesktop = pixiecss({
	width: 223,
});
export const alertBorder = pixiecss({
	borderColor: 'core.warningred.600',
});
export const fullNameErroStyle = pixiecss({
	marginTop: 'space.12',
	display: 'flex',
	flexDirection: 'row',
});
export const imageCountError = pixiecss({
	textStyle: 'Semantics/Para/Small',
	color: 'core.warningred.600',
	marginTop: 'space.8',
});
export const imageErrorText = pixiecss({
	marginTop: 8,
	display: 'flex',
	flexDirection: 'row',
});
export const closeButton = pixiecss({
	position: 'absolute',
	right: 0,
	top: -3,
	background: 'none',
	border: 'none',
	cursor: 'pointer',
});
export const previewImageContainer = pixiecss({
	height: 134,
	width: 96,
	position: 'relative',
	borderRadius: 6,
	zIndex: 1000,
});
export const previewImage = pixiecss({
	objectFit: 'cover',
	borderRadius: 6,
});
export const previewContainer = pixiecss({
	display: 'flex',
	flexDirection: 'row',
	gap: 6,
});
export const imagePlaceholderContainer = pixiecss({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	flexDirection: 'column',
	marginTop: 33,
});

export const inputNameContainermobile = pixiecss({
	marginTop: 'space.24',
	width: '100%',
});
export const inputNameContainerDesktop = pixiecss({
	marginTop: 'space.24',
	width: 495,
});
export const warningImagePadding = pixiecss({
	paddingTop: 'space.2',
	paddingRight: 'space.2',
});
export const marginTopFeedbackTitle = pixiecss({
	marginTop: 'space.24',
});
export const marginTopBookingId = pixiecss({
	marginTop: 'space.24',
});
export const feedbackInfoContainer = pixiecss({
	display: 'flex',
	flexDirection: 'row',
});

export const feedbackErrorContainer = pixiecss({
	display: 'flex',
	flexDirection: 'row',
	paddingTop: 'space.8',
});
export const feedbackPaddingHorizontal = pixiecss({
	paddingLeft: 'space.8',
	paddingRight: 'space.8',
});
export const feedbackTickStyle = pixiecss({
	marginTop: 'space.10',
});
export const imageErrorContainer = pixiecss({
	display: 'flex',
	justifyContent: 'space-between',
});
export const marginTopBookingTextWeb = pixiecss({
	marginTop: 0,
});
export const marginTopBookingTextMobile = pixiecss({
	marginTop: 'space.12',
});

export const imageUploadBorderContainer = pixiecss({
	justifyContent: 'center',
	alignItems: 'center',
	border: '1px dotted',
	display: 'flex',
	color: 'core.grey.400',
});

export const placeHolderImageMargin = pixiecss({
	marginLeft: 'space.10',
});

export const innerContainerEmpty = pixiecss({
	display: 'flex',
	flexDirection: 'row',
});
