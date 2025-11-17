import { css, cx } from '@headout/pixie/css';

const DIMENSIONS = {
	MODAL_WIDTH: '588px',
	MODAL_HEIGHT: '700px',
} as const;

export const ellipsisTextStyles = css({
	overflowX: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	lineHeight: 'normal',
});

export const noFocusOutlineStyles = css({
	outline: 'none',
	'&:focus': {
		outline: 'none',
	},
	'&:focus-visible': {
		outline: 'none',
	},
});

export const pickupFieldMobileContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	paddingX: 'space.16',
	paddingY: 'space.20',
	width: '100%',

	borderBottom: '6px solid',
	borderColor: 'core.grey.100',
});

export const pickupFieldContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	marginTop: 'space.80',
	width: '100%',
	marginBottom: 'space.16',
});

export const pickupFieldMobileInputContainerStyles = css({
	marginTop: 'space.16',
	width: '100%',
});

export const pickupFieldInputContainerStyles = css({
	marginTop: 'space.24',
	width: 'calc(50% - 12px)',
	minWidth: 'calc(50% - 12px)',
});

export const pickupFieldInputWrapperStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	flexWrap: 'wrap',
});

export const pickupFieldMobileInputWrapperStyles = css({
	display: 'flex',
	flexDirection: 'column',
	width: '100%',
});

/**
 * Fixed values are usedfor font size and line height
 * to match the subheading styles for custom fields already present on the checkout screen
 */
export const pickupFieldSubHeadingStyles = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'core.grey.800',
	fontSize: '14px',
	lineHeight: '20px',
});

/**
 * Fixed values are usedfor font size and line height
 * to match the subheading styles for custom fields already present on the checkout screen
 */
export const pickupFieldSubHeadingMobileStyles = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'core.grey.700',
	fontSize: '14px',
	lineHeight: '20px',
	marginTop: 'space.4',
});

export const pickupSlideCloseButtonStyles = css({
	cursor: 'pointer',
	height: '1.5rem',
	width: '1.5rem',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

export const pickupSlideHeaderStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	paddingY: 'space.16',
	paddingX: 'space.16',
});

export const pickupSlideContentCommonStyles = css({
	overflow: 'hidden',
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
});

export const pickupCommonContentHeaderContainerStyles = (props: {
	isMapView: boolean;
}) =>
	css({
		display: 'flex',
		flexDirection: 'column',
		width: '100%',
		boxShadow: props.isMapView ? 'shadow.level.1' : 'none',
		zIndex: 100000001,
	});

export const pickupSlideContentHeightStyles = css({
	height: '100%',
});

export const pickupSlideContentHeightMobileStyles = css({
	height: '100%',
});

export const pickupSlideContentStyles = cx(
	pickupSlideContentCommonStyles,
	pickupSlideContentHeightStyles,
);

export const pickupSlideContentMobileStyles = cx(
	pickupSlideContentCommonStyles,
	pickupSlideContentHeightMobileStyles,
);

export const pickupFieldInputStyles = css({
	cursor: 'auto',
	paddingRight: 'space.40 !important',
});

/** Pickup field footer styles: Start*/
export const pickupFieldFooterStyles = css({
	marginTop: 'space.12',
});

export const pickupFieldFooterMobileStyles = css({
	marginTop: 'space.12',
});
/** Pickup field footer styles: End*/

/** Swipesheet styles: Start*/
export const pickupSwipeSheetContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	width: '100%',
});
/** Swipesheet styles: End*/

/** Modal styles: Start*/
export const pickupModalRootStyles = css({
	width: DIMENSIONS.MODAL_WIDTH,
	maxWidth: DIMENSIONS.MODAL_WIDTH,
	height: '100%',
});

export const pickupModalOverlayStyles = css({
	'& .core-modal-container': {
		background: 'rgba(0, 0, 0, 0.4)',
	},
	'& .core-modal-content': {
		minWidth: 'auto!',
		minHeight: 'auto!',
		borderRadius: 'radius.12',
	},
});

export const pickupModalBodyStyles = css({
	padding: '0!',
	height: DIMENSIONS.MODAL_HEIGHT,
});

export const pickupModalStyles = css({
	height: DIMENSIONS.MODAL_HEIGHT,
	'& [data-testid="modal-close-button"]': {
		'&:hover': {
			backgroundColor: 'transparent',
		},
	},
});

export const pickupModalHeaderStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	width: '100%',
	height: '100%',
});

export const pickupSlideHeaderContentStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.2',
});

export const pickupModalHeaderContainerStyles = css({
	paddingX: 'space.20!',
	paddingY: 'space.14!',
	borderBottom: '0px !important',
	minHeight: '56px',
});
/** Modal styles: End*/

/** Search bar styles: Start*/
export const pickupSearchContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	height: '100%',
	overflow: 'hidden',
});

export const pickupSearchBarStyles = css({
	paddingX: 'space.20',
	paddingY: 'space.16',
	position: 'relative',
});

export const pickupSearchBarMobileStyles = css({
	paddingX: 'space.16',
	paddingY: 'space.16',
	position: 'relative',
});

export const pickupSearchInputStyles = (props: { isClearVisible: boolean }) =>
	css({
		borderRadius: '0px !important',
		borderRight: '0px !important',
		borderLeft: '0px !important',
		padding: '20px !important',
		paddingRight: props.isClearVisible
			? '70px !important'
			: '48px !important',
		'&:focus': {
			borderColor: 'core.grey.300 !important',
		},
	});

export const pickupSearchClearTextStyles = css({
	cursor: 'pointer',
	fontSize: '12px',
});
/** Search bar styles: End*/

/** View list panel styles: Start*/
export const pickupViewListPanelContainerStyles = (props: {
	isMobile: boolean;
}) =>
	css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingX: props.isMobile ? 'space.16' : 'space.20',
		paddingY: props.isMobile ? 'space.8' : 'space.10',
		width: '100%',
	});
/** View list panel styles: End*/

/** Map styles: Start*/
export const pickupCommonMapStyles = css({
	height: '100%',
	width: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

export const pickupCommonMapHiddenStyles = css({
	display: 'none',
});
/** Map styles: End*/

/** Search results styles: Start*/
export const pickupResultsContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	height: '100%',
	overflow: 'hidden',
	width: '100%',
});

export const pickupResultsHeaderStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	paddingX: 'space.20',
	paddingY: 'space.10',
	maxHeight: '0',
	opacity: 0,
	overflow: 'hidden',
	transition: 'transform 0.3s cubic-bezier(0, 0, 0.3, 1)',
	'&[data-visible="true"]': {
		maxHeight: '100px',
		opacity: 1,
		transform: 'translateY(0)',
	},
});

export const pickupResultsHeaderMobileStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	marginBottom: 'space.8',
	paddingX: 'space.16',
	maxHeight: '0',
	opacity: 0,
	overflow: 'hidden',
	transition: 'transform 0.3s cubic-bezier(0, 0, 0.3, 1)',
	'&[data-visible="true"]': {
		maxHeight: '100px',
		opacity: 1,
		transform: 'translateY(0)',
		marginBottom: 'space.8',
	},
});

export const pickupResultsHeaderButtonStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.4',
	cursor: 'pointer',
	color: 'core.oceanblue.800',
});

export const pickupResultsListStyles = css({
	display: 'flex',
	flex: 1,
	overflowY: 'auto',
	maxHeight: '100%',
	flexDirection: 'column',
	paddingX: 'space.20',
	transform: 'translateY(0)',
	transition: 'transform 0.3s cubic-bezier(0, 0, 0.3, 1)',
	'&[data-header-visible="true"]': {
		transform: 'translateY(0)',
	},
});

export const pickupResultsListMobileStyles = css({
	display: 'flex',
	flex: 1,
	overflowY: 'auto',
	maxHeight: '100%',
	flexDirection: 'column',
	paddingX: 'space.16',
	transform: 'translateY(0)',
	transition: 'transform 0.3s cubic-bezier(0, 0, 0.3, 1)',
	'&[data-header-visible="true"]': {
		transform: 'translateY(0)',
	},
});

export const pickupResultItemStyles = css({
	display: 'flex',
	paddingY: 'space.16',
	flexDirection: 'column',
	gap: 'space.16',
	'&:not(:last-child)': {
		borderBottom: '1px solid',
		borderColor: 'core.grey.200',
	},
	'&:hover': {
		cursor: 'pointer',
	},
});

export const pickupResultItemSlideInStyles = css({
	display: 'flex',
	paddingY: 'space.16',
	flexDirection: 'column',
	gap: 'space.16',
	opacity: 0,
	transform: 'translateY(20px)',
	transition:
		'opacity 0.3s cubic-bezier(0, 0, 0.3, 1), transform 0.3s cubic-bezier(0, 0, 0.3, 1)',
	'&:not(:last-child)': {
		borderBottom: '1px solid',
		borderColor: 'core.grey.200',
	},
	'&:hover': {
		cursor: 'pointer',
	},
	'&[data-animated="true"]': {
		opacity: 1,
		transform: 'translateY(0)',
	},
});

export const pickupResultItemContentStyles = css({
	display: 'flex',
	alignItems: 'flex-start',
	gap: 'space.10',
	transform: 'scale(1)',
	transition: 'transform 0.1s ease-out',
	'&[data-active="true"]': {
		transform: 'scale(0.98)',
	},
	'&[data-selected="true"]': {
		color: 'core.purps.700',
	},
	'&:hover [data-id="icon-container"]': {
		backgroundColor: 'core.purps.20',
		color: 'core.primary.purps',
		'--location-star-color': 'var(--colors-core-primary-purps)',
	},
	// Disable hover effects on touch devices to prevent stuck hover states
	'@media (hover: none) and (pointer: coarse)': {
		'&:hover [data-id="icon-container"]': {
			backgroundColor: 'core.grey.100',
			color: 'inherit',
			'--location-star-color': 'inherit',
		},
	},
	// Additional touch device handling to prevent hover state persistence
	'@media (hover: none)': {
		'&:hover [data-id="icon-container"]': {
			backgroundColor: 'core.grey.100',
			color: 'inherit',
			'--location-star-color': 'inherit',
		},
	},
});

export const pickupResultIconStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: '40px',
	height: '40px',
	minWidth: '40px',
	borderRadius: 'radius.8',
	backgroundColor: 'core.grey.100',
	transition: 'background-color 0.2s ease, color 0.2s ease',
	'&[data-selected="true"]': {
		backgroundColor: 'core.purps.20',
		color: 'core.primary.purps',
	},
	// Reset hover state on touch devices
	'@media (hover: none)': {
		'&:hover': {
			backgroundColor: 'core.grey.100',
			color: 'inherit',
		},
	},
});

export const pickupResultItemPickupAvailableStyles = css({
	display: 'flex',
	gap: 'space.4',
	color: 'core.okaygreen.700',
	paddingTop: 'space.2',
	alignItems: 'center',
	'&[data-selected="true"]': {
		color: 'core.purps.700',
	},
});

export const pickupResultItemDetailsStyles = css({
	minWidth: '0',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
	flex: 1,
	justifyContent: 'center',
});

export const pickupResultItemLoadingStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	height: '36px',
	color: 'core.candy.600',
});

export const pickupSearchInputContainerStyles = css({
	position: 'relative',
	width: '100%',

	'& > div > div': {
		right: '20px !important',
	},
});

export const pickupSearchResultDropdownContentContainerStyles = css({
	position: 'absolute',
	top: 'calc(100% + 12px)',
	left: '20px',
	width: 'calc(100% - 40px)',
	backgroundColor: 'core.primary.white',
	borderRadius: 'radius.12',
	boxShadow: 'shadow.top.1',
	zIndex: 100000001,
	maxHeight: '364px',
	overflow: 'auto',
});
/** Search results styles: End*/

/** Confirm location styles: Start*/
export const pickupConfirmLocationContainerAnimatedStyles = css({
	height: 'min-content',
	width: '100%',
	boxShadow: 'shadow.top.1',
	backgroundColor: 'core.primary.white',
	minWidth: '0',
	transform: 'translateY(100%)',
	transition:
		'transform 0.3s cubic-bezier(0, 0, 0.3, 1), opacity 0.3s cubic-bezier(0, 0, 0.3, 1)',
	opacity: 0,
	pointerEvents: 'none',
	'&[data-visible="true"]': {
		transform: 'translateY(0)',
		opacity: 1,
		pointerEvents: 'auto',
	},
	'&[data-visible="false"]': {
		transform: 'translateY(100%)',
		opacity: 0,
		height: 0,
		pointerEvents: 'none',
	},
	'&[data-map-open="true"]': {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
		zIndex: 10,
	},
});

export const pickupConfirmLocationHeaderStyles = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	paddingY: 'space.16',
	paddingX: 'space.16',
	borderBottom: '1px solid',
	borderColor: 'core.grey.200',
});

export const pickupConfirmLocationStyles = css({
	display: 'flex',
	gap: 'space.12',
	paddingX: 'space.24',
	paddingY: 'space.12',
	width: '100%',
	minWidth: '0',
});

export const pickupConfirmLocationMobileStyles = css({
	display: 'flex',
	flexDirection: 'column',
	height: 'min-content',
	gap: 'space.16',
	paddingX: 'space.16',
	paddingY: 'space.16',
	width: '100%',
});

export const pickupConfirmLocationButtonContainerStyles = css({
	minWidth: '180px',
	alignSelf: 'flex-end',
});

export const pickupConfirmLocationButtonContainerMobileStyles = css({
	width: '100%',
});

export const pickupConfirmLocationContentStyles = css({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	gap: 'space.4',
	minWidth: '0',
	paddingBottom: 'space.4',
	alignSelf: 'flex-end',
});

export const pickupConfirmLocationItemStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.10',
	minWidth: '0',
});

export const pickupConfirmLocationBannerStyles = css({
	paddingY: 'space.12!',
	paddingX: 'space.24!',
	backgroundColor: 'core.candy.100!',
});

export const pickupConfirmLocationHeaderBannerStyles = (props: {
	isMobile: boolean;
}) =>
	css({
		paddingY: 'space.8!',
		paddingX: props.isMobile ? 'space.16!' : 'space.20!',
		backgroundColor: 'core.candy.100!',
	});

export const pickupConfirmClearButtonStyles = css({
	padding: 'space.4',
});

export const pickupConfirmLocationNotesContainerStyles = css({
	display: 'flex',
	flexGrow: 1,
});

export const pickupConfirmLocationNotesStyles = css({
	paddingX: 'space.24!',
	paddingY: 'space.14!',
	maxHeight: 'fit-content!',
});

export const pickupConfirmLocationMobileNotesStyles = css({
	padding: 'space.12!',
	maxHeight: 'fit-content!',
});

export const pickupConfirmLocationNotesListStyle = (props: {
	isMobile: boolean;
}) =>
	css({
		listStyle: 'disc',
		paddingLeft: props.isMobile ? '16px' : '12px',
		margin: 0,
		'& > li': {
			marginBottom: '4px',
			'&::marker': {
				fontSize: props.isMobile ? '8px' : '10px',
			},
		},
	});

export const pickupConfirmLocationNotesItemStyle = css({
	display: 'inline',
});
/** Confirm location styles: End*/

/** Map marker styles: Start*/
export const pickupMapMarkerStyles = css({
	'&[data-selected="true"]': {
		color: 'core.primary.purps',
	},
});
/** Map marker styles: End*/

/** Map container styles: Start*/
export const pickupMapContainerStyles = css({
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'column',
	touchAction: 'none',
});
/** Map container styles: End*/

/** Global notes styles: Start*/
export const pickupFieldGlobalNotesContainerStyles = css({
	marginTop: 'space.12',
});

export const pickupFieldGlobalNotesBannerStyles = css({
	padding: 'space.12!',
	maxHeight: 'fit-content!',
});

export const pickupFieldGlobalNotesTextStyles = css({
	display: '-webkit-box' as any,
	WebkitBoxOrient: 'vertical' as any,
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	marginBottom: 'space.4',
} as any);

export const webkitLineClampUnsetStyles = css({
	WebkitLineClamp: 'unset',
});

export const webkitThreeLineClampStyles = css({
	WebkitLineClamp: 2,
});

export const pickupFieldGlobalNotesExpanedStyles = cx(
	pickupFieldGlobalNotesTextStyles,
	webkitLineClampUnsetStyles,
);

export const pickupFieldGlobalNotesCollapsedStyles = cx(
	pickupFieldGlobalNotesTextStyles,
	webkitThreeLineClampStyles,
);

export const pickupFieldLinkNoHoverStyles = css({
	'&:hover': {
		color: 'inherit !important',
		textDecoration: 'none !important',
	},
});
/** Global notes styles: End*/
