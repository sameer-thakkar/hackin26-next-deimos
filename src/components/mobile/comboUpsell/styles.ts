/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const UpsellWrapper = styled.div`
	margin: 0 1.5rem;
	min-height: 100vh;
	margin-bottom: 5.625rem;
`;

const UpsellHeadingContainer = styled.div`
	margin-bottom: 1.5rem;

	.upsell-heading-para {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const CustomizableContainer = styled.div<{
	$width?: number;
	$height?: number;
	//flex
	$flex?: number;
	$flexDirection?: 'row' | 'column';
	$alignItems?: 'center' | 'stretch' | 'flex-start' | 'flex-end';
	$justiftContent?:
		| 'center'
		| 'space-between'
		| 'space-around'
		| 'flex-start'
		| 'flex-end'
		| 'space-around';
	//margin
	$marginTop?: number;
	$marginBottom?: number;
	$marginLeft?: number;
	$marginRight?: number;
	$marginHorizontal?: number;
	$marginVertical?: number;
	$margin?: string;
	//padding
	$paddingTop?: number;
	$paddingBottom?: number;
	$paddingLeft?: number;
	$paddingRight?: number;
	$paddingHorizontal?: number;
	$paddingVertical?: number;
	$padding?: string;
	//display
	$display?: 'flex' | 'block' | 'inline' | 'none';
	//border
	$borderRadius?: number;
	$borderColor?: string;
	$borderStyle?: string;
}>`
	//dimensions
	width: ${({ $width }) => ($width ? `${$width}rem` : `100%`)};
	${({ $height }) => $height && `height: ${$height}rem;`};

	//margin
	${({ $margin }) => $margin && `margin: ${$margin};`};
	${({ $marginHorizontal }) =>
		$marginHorizontal && `margin: 0rem ${$marginHorizontal}rem;`};
	${({ $marginVertical }) =>
		$marginVertical && `margin: ${$marginVertical}rem 0rem`};
	${({ $marginLeft }) => $marginLeft && `margin-left: ${$marginLeft}rem;`};
	${({ $marginRight }) =>
		$marginRight && `margin-right: ${$marginRight}rem;`};
	${({ $marginTop }) => $marginTop && `margin-top: ${$marginTop}rem;`};
	${({ $marginBottom }) =>
		$marginBottom && `margin-bottom: ${$marginBottom}rem;`};

	//padding
	${({ $padding }) => $padding && `padding: ${$padding};`};
	${({ $paddingHorizontal }) =>
		$paddingHorizontal && `padding: 0rem ${$paddingHorizontal}rem;`};
	${({ $paddingVertical }) =>
		$paddingVertical && `padding: ${$paddingVertical}rem 0rem`};
	${({ $paddingLeft }) =>
		$paddingLeft && `padding-left: ${$paddingLeft}rem;`};
	${({ $paddingRight }) =>
		$paddingRight && `padding-right: ${$paddingRight}rem;`};
	${({ $paddingTop }) => $paddingTop && `padding-top: ${$paddingTop}rem;`};
	${({ $paddingBottom }) =>
		$paddingBottom && `padding-bottom: ${$paddingBottom}rem;`};

	//display
	display: ${({ $display }) => ($display ? `${$display}` : `block`)};

	//flex
	${({ $flex }) => $flex && `flex: ${$flex};`};
	flex-direction: ${({ $flexDirection }) =>
		$flexDirection ? `${$flexDirection}` : `row`};
	align-items: ${({ $alignItems }) => $alignItems && `${$alignItems}`};
	justify-content: ${({ $justiftContent }) =>
		$justiftContent && `${$justiftContent}`};
`;

const UpsellHeadingTop = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 0.125rem;

	.upsell-book-together-title {
		color: ${colors.GREY[44]};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

		.upsell-gradient-title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			background: linear-gradient(to right, #7d17f6, #ff409c);
			-webkit-text-fill-color: transparent;
			-webkit-background-clip: text;
		}
	}
`;

const UpsellLottieContainer = styled.div``;

const UpsellExperienceCardList = styled.div``;

const UpsellProductCardStyled = styled.div<{ $isSelected: boolean }>`
	border: 0.0625rem solid ${colors.GREY.E2};
	border-radius: 0.5rem;
	margin-bottom: 1.5rem;
	display: flex;
	flex-direction: column;
	cursor: 'pointer';
	position: relative;
	overflow: hidden;

	${({ $isSelected }) =>
		$isSelected &&
		`
    border: 0.0625rem solid ${colors.PURPS};
  `}
`;

const UpsellExperienceCardInner = styled.div`
	display: flex;
	flex-direction: row;
`;

const UpsellCardImage = styled.div<{ $isSelected: boolean }>`
	position: relative;
	min-height: 9.6875rem;
	min-width: 34%;
	width: 34%;

	.upsell-card-image {
		object-fit: cover;
		border-top-left-radius: 0.5rem;
		border-bottom-left-radius: 0.5rem;
		width: 100%;
		height: 100%;

		${({ $isSelected }) =>
			$isSelected && `border-bottom-left-radius: 0rem;`}
	}
`;

const UpsellCardContent = styled.div`
	margin: 0.5625rem 2rem 0.5625rem 0.75rem;

	.upsell-card-exp-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	}

	.line-clamp {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
`;

const UpsellCardRatingContainer = styled.div<{ $isExperienceCard: boolean }>`
	display: flex;
	align-items: center;
	margin-bottom: 0.125rem;

	.upsell-card-avg-rating {
		display: flex;
		align-items: center;

		h4 {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${COLORS.TEXT.HEADOUT_CANDY_1};
			margin-left: 0.1688rem;

			${({ $isExperienceCard }) =>
				$isExperienceCard &&
				`
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
  			`}
		}
	}

	.upsell-card-rating-ct {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-left: 0.25rem;
		color: ${colors.GREY[88]};

		${({ $isExperienceCard }) =>
			$isExperienceCard &&
			`
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
  			`}
	}
`;

const UpsellCardPriceContainer = styled.div<{
	$isExperienceCard: boolean;
}>`
	margin-top: 0rem;
	flex: 1;

	.upsell-card-from-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY[88]};

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			text-decoration: line-through;
		}
	}

	${({ $isExperienceCard }) =>
		$isExperienceCard &&
		`
    margin-top: 0.0625rem;
        
  `}
`;

const UpsellCardFinalPrice = styled.div`
	display: flex;
	align-items: center;
	margin-top: 0.25rem;

	h4 {
		color: ${colors.GREY[44]};
		white-space: nowrap;

		.upsell-final-price-heading_small {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		.upsell-final-price-heading_xs {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}

	.upsell-card-discount {
		background-image: linear-gradient(to right, #952bff, #ca81ff);
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${colors.WHITE};
		padding: 0 0.25rem 0.0625rem;
		display: flex;
		align-items: center;
		border-radius: 0.125rem;
		margin-left: 0.25rem;
		text-transform: uppercase;
	}
`;

const UpsellCardMoreDetailsContainer = styled.div`
	margin: 0.5rem 0;
	display: flex;
	align-items: center;
	flex-direction: row;

	.upsell-info-icon {
		display: block;
	}

	.upsell-more-details-text {
		display: block;
		align-items: center;
		margin-right: 0.125rem;
		color: ${colors.PURPS_DARK};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const UpsellCardSelectCircle = styled.div<{ $isSelected: boolean }>`
	position: absolute;
	right: 0.375rem;
	top: 0.375rem;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 50%;
	border: 0.0625rem solid ${colors.GREY.E2};
	background: ${colors.WHITE};

	${({ $isSelected }) =>
		$isSelected &&
		`background-image: linear-gradient(45deg, #952bff, #ca81ff);`}

	.upsell-card-select-inner {
		background: ${colors.WHITE};
		height: 0.5rem;
		width: 0.5rem;
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		border-radius: 50%;
	}
`;

const CardBottomDrawerStyled = styled.div`
	padding: 1.25rem 0.75rem 1rem;
	background: ${colors.GREY.F8};
`;

const CardSelectionSection = styled.div<{ $isSelectionDisabled: boolean }>`
	background: ${colors.WHITE};
	margin-bottom: 0.75rem;
	padding: 0.75rem 1.125rem;
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	border-radius: 0.375rem;
	border: 1px solid var(--purps-level-10, #f3e9ff);
	background: var(--brand-colors-white, #fff);

	${props =>
		props.$isSelectionDisabled &&
		`
      opacity: 0.5;
      background: ${colors.GREY.E2}
      pointer-events: none;
    `}

	.drawer-selection {
		display: flex;
		align-items: center;
		flex: 1;

		.drawer-text {
			margin-left: 0.625rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

const UpsellBottomBarStyled = styled.div`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	background-color: #fff;
	z-index: 1000;
	border-top: 0.0625rem solid ${colors.GREY.E2};
	padding: 1rem 1.5rem 1.25rem;
	box-shadow: 0rem -0.125rem 0.75rem rgba(84, 84, 84, 0.1);
	display: flex;
	align-items: center;
	justify-content: space-between;

	.upsell-proceed-cta {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY_DS.G2};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}
`;

const UpsellProceedCTA = styled.button<{
	$isSkippingEnabled?: boolean;
	$isSelectionComplete?: boolean;
}>`
	background-color: ${colors.PURPS};
	display: flex;
	padding: 0.6875rem 1rem 0.8125rem;
	border-radius: 0.5rem;
	cursor: pointer;
	box-shadow: 0rem 0.5rem 0.9375rem 0rem rgba(128, 0, 255, 0.3);
	justify-content: center;

	${({ $isSelectionComplete }) =>
		!$isSelectionComplete &&
		`width: 100%;
		`}

	${({ $isSkippingEnabled }) =>
		$isSkippingEnabled &&
		`background: ${colors.PURPS_LEVEL[10]};
		 box-shadow: none;
		`}

	.upsell-cta-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};

		${({ $isSkippingEnabled }) =>
			$isSkippingEnabled &&
			`color: ${colors.PURPS};
		`}
	}
`;

const UpsellProductDrawer = styled.div`
	overflow-y: scroll;
	overflow-x: hidden;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};
`;

const UpsellProductDrawerImage = styled.div`
	.upsell-prd-image {
		border-radius: 0.5rem;
		object-fit: cover;
		width: 100%;
		height: 100%;
	}
`;

const UpsellProductDrawerInfo = styled.div`
	margin-top: 1.5rem;

	.upsell-prd-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const UpsellProductDrawerPriceAndRating = styled.div`
	display: flex;
	align-items: center;
	margin-top: 1rem;
`;

const ReviewOverlayWrapper = styled.div`
	padding: 0 1.5rem 1.5rem;
	z-index: 101;
	background-color: white;
`;

const SkeletonWrapper = styled.div<{ $isMarginRequired?: boolean }>`
	width: inherit;
	${({ $isMarginRequired }) => $isMarginRequired && `margin: 0rem 1.5rem;`};
`;

const SkeletonImage = styled.div<{ $gradientPresent?: boolean }>`
	height: 12.5rem;
	border-radius: 0.5rem;
	animation: skeleton-shine 1.8s linear infinite forwards;
	background: #f9f7f7;
	background: linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%);

	@keyframes skeleton-shine {
		0% {
			background-position: -29.25rem 0;
		}
		100% {
			background-position: 29.25rem 0;
		}
	}
`;

const SkeletonBox = styled.div<{
	$width?: number;
	$height?: number;
	$flex?: number;
	$margin?: string; //need to include px with the string
	$gradientPresent?: boolean;
}>`
	border-radius: 0.25rem;
	width: ${({ $width }) => $width && `${$width}rem`};
	height: ${({ $height }) => ($height ? `${$height}rem` : `100%`)};
	${({ $flex }) => $flex && `flex: ${$flex};`};
	${({ $margin }) => $margin && `margin: ${$margin};`};
	animation: skeleton-shine 1.8s linear infinite forwards;
	background: #f9f7f7;
	background: linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%);

	@keyframes skeleton-shine {
		0% {
			background-position: -29.25rem 0;
		}
		100% {
			background-position: 29.25rem 0;
		}
	}
`;

const FlexiTimeDetailsWrapper = styled.div`
	background-color: ${colors.FADED_PALE};
	padding: 0.5rem 0.75rem;
	box-shadow: 0rem 0.0625rem 0rem 0rem #e2e2e2;
`;

const TourInfo = styled.div`
	margin-bottom: 0.5rem;
	display: flex;
	align-items: center;

	svg {
		width: 0.75rem;
		height: 0.75rem;
		margin-right: 0.5rem;
	}

	.tour-info-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.PEACHY_ORANGE};
		display: block;
	}

	&:last-child {
		margin-bottom: 0;
	}
`;

const BottomBarBreakupContainer = styled.div`
	display: flex;
	flex-direction: column;

	.upsell-breakup-total-price {
		color: ${colors.GREY[66]};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	.upsell-break-scratch-price {
		color: ${colors.GREY[88]};
		text-decoration: line-through;
		margin-left: 0.25rem;
	}

	.upsell-breakup-final-price {
		margin-top: 0.25rem;
		color: ${colors.GREY[44]};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		display: flex;
		align-items: center;

		.upsell-breakup-chev-cont {
			border-radius: 50%;
			display: flex;
			width: 1.25rem;
			height: 1.25rem;
			padding: 0.3438rem;
			align-items: flex-start;
			background: ${colors.PURPS_LEVEL[10]};
		}

		h4 {
			display: block;
			margin-right: 0.5rem;
		}
	}
`;

const TimeDrawerWrapper = styled.div`
	max-height: initial;
	padding-bottom: 0rem;
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	row-gap: 0.75rem;
	margin-bottom: 1.5625rem;
`;

const PaxDetails = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 0.75rem;

	&:last-child {
		margin-bottom: 0;
	}
`;

const PaxSelection = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY['44']};
`;

const PaxPrice = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};
	color: ${colors.GREY['44']};
`;

const TourNumber = styled.div`
	grid-area: tour-number;
	border-radius: 50%;
	background-color: ${colors.GREY['44']};
	margin-right: 0.75rem;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 1.5rem;
	width: 1.5rem;

	.tour-number-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.WHITE};
	}
`;

const TourName = styled.div`
	grid-area: tour-name;

	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const TourBreakupSection = styled.div<{ $isLast: boolean }>`
	display: flex;
	flex-direction: column;
	margin-bottom: 1.5rem;

	${({ $isLast }) => $isLast && `margin-bottom: 0`};
`;

const TourDetails = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0.75rem 1.25rem;
	background-color: ${colors.GREY.F8};
`;

const TourTitle = styled.div`
	display: grid;
	grid-template-areas: 'tour-number tour-name edit';
	grid-template-columns: min-content auto min-content;
	align-items: center;
	padding-bottom: 0.375rem;
	border-bottom: 0.0625rem dashed ${colors.GREY.E2};
`;

const SlotDetails = styled.div`
	margin-top: 0.5rem;

	.slot-details {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const TourPaxBreakupSection = styled.div`
	margin-top: 1rem;
	padding: 0 1.25rem;
`;

const BookingPriceBreakupWrapper = styled.div`
	padding: 0 1.25rem;
`;

const BreakupLoaderWrapper = styled.div`
	display: flex;
`;

const SkeletonBottomBar = styled.div`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	background-color: #fff;
	z-index: 1000;
	border-top: 0.0625rem solid ${colors.GREY.E2};
	padding: 0.875rem 1.5rem;
	box-shadow: 0rem -0.125rem 0.75rem rgba(84, 84, 84, 0.1);
	display: flex;
	align-items: center;
	justify-content: space-between;
`;

export {
	BookingPriceBreakupWrapper,
	BottomBarBreakupContainer,
	BreakupLoaderWrapper,
	CardBottomDrawerStyled,
	CardSelectionSection,
	CustomizableContainer,
	FlexiTimeDetailsWrapper,
	PaxDetails,
	PaxPrice,
	PaxSelection,
	ReviewOverlayWrapper,
	SkeletonBottomBar,
	SkeletonBox,
	SkeletonImage,
	SkeletonWrapper,
	SlotDetails,
	TimeDrawerWrapper,
	TourBreakupSection,
	TourDetails,
	TourInfo,
	TourName,
	TourNumber,
	TourPaxBreakupSection,
	TourTitle,
	UpsellBottomBarStyled,
	UpsellCardContent,
	UpsellCardFinalPrice,
	UpsellCardImage,
	UpsellCardMoreDetailsContainer,
	UpsellCardPriceContainer,
	UpsellCardRatingContainer,
	UpsellCardSelectCircle,
	UpsellExperienceCardInner,
	UpsellExperienceCardList,
	UpsellHeadingContainer,
	UpsellHeadingTop,
	UpsellLottieContainer,
	UpsellProceedCTA,
	UpsellProductCardStyled,
	UpsellProductDrawer,
	UpsellProductDrawerImage,
	UpsellProductDrawerInfo,
	UpsellProductDrawerPriceAndRating,
	UpsellWrapper,
};
