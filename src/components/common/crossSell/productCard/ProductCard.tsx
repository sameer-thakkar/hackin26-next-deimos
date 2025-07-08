import { memo, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll } from 'react-scroll';
import Image from 'next/image';

import AerImage from '@headout/aer/src/atoms/Image';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Price from 'Components/common/price';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import {
	Shimmer,
	ShimmerWrapper,
} from 'Components/mobile/experimentalSelectScreen/variants/variantCard/components/loader';

import LoadingDots from 'Assets/svg/loadingDots';
import { StarFullSvg } from 'Assets/svg/star';

import {
	getDiscountedPrice,
	getFormattedPaxString,
} from 'Utils/crossSell/baseUtils';
import type {
	IPriceProfile,
	IProductCardBase,
	ISelectionMap,
	IVariant,
	TPaxValidation,
} from 'Utils/crossSell/types';
import { stopEventPropagation, truncateNumber } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { strings } from 'Constants/strings';

import { DatePickerWrapper } from '../datePickerWrapper/DatePickerWrapper';
import { PaxSelectionSection } from '../paxSelectionSection/PaxSelectionSection';
import {
	OperatingHoursSection,
	TimeSelectionSection,
} from '../timeSelectionSection/TimeSelectionSection';
import { VariantSelectionSection } from '../variantSelectionSection/VariantSelectionSection';

import { CheckCircleSVG } from './assets/svg/CheckCircle';
import { ChevronDown } from './assets/svg/ChevronDown';
import {
	GreenStrip,
	LoaderWrapper,
	LoadingBottomBar,
	LoadingCard,
	LoadingContainer,
	LoadingContent,
	MoreDetails,
	ProductAddCTAWrapper,
	ProductCardContainer,
	ProductCardExpandedSectionContainer,
	ProductCardLower,
	ProductCardUpper,
	ProductName,
	ProductPriceContainer,
	ProductSelectCTAWrapper,
	RatingsAndReviewContainer,
} from './styles';

const STAR_SVG_ICON_DIMENSIONS = 12;
const LOADING_DOTS_SVG_DIMENSIONS = {
	WIDTH: 39,
	HEIGHT: 20,
};
const PRODUCT_IMAGE_IMGIX_DIMENSIONS = {
	WIDTH: 278,
	HEIGHT: 208,
};
const PRODUCT_IMAGE_RENDER_DIMENSIONS = {
	WIDTH: 139,
	HEIGHT: 104,
};

const ExpandedLoader = () => (
	<LoaderWrapper>
		<LoadingCard>
			<LoadingContent>
				<LoadingContainer $height='3.5rem' $width='100%' />
				<LoadingContainer $height='3.5rem' $width='100%' />
				<LoadingContainer $height='3.5rem' $width='100%' />
			</LoadingContent>
			<LoadingBottomBar>
				<LoadingContainer $height='18px' $width='138px' />
				<LoadingContainer $height='36px' $width='138px' />
			</LoadingBottomBar>
			<ShimmerWrapper>
				<Shimmer />
			</ShimmerWrapper>
		</LoadingCard>
	</LoaderWrapper>
);

interface IProductCard
	extends Omit<IProductCardBase, 'selectedCardTourGroupId'> {
	addItemToCartSelections: () => void;
	cumulativeFinalPrice: number | null;
	groupSize: number;
	isCartUpdateLoading: boolean;
	isFlexibleStart: boolean;
	isPriceFetching: boolean;
	isSelectionLoading: boolean;
	onDateChange: (date: string | null) => void;
	onProductCardSelected: () => void;
	openCalendar: () => void;
	openPaxSelectionDrawer: () => void;
	openProductDetailsDrawer: () => void;
	openTimeSelectionDrawer: () => void;
	openVariantSelectionDrawer: () => void;
	paxValidation: TPaxValidation | null;
	priceProfile: IPriceProfile | null;
	selectedDate: string;
	selectedInventoryType: string;
	selectedTime: string;
	selectedTourId: string;
	selectedVariantId: string;
	selectionMap: ISelectionMap;
	shouldShowCardExpandedState: boolean;
	sortedVariantList: Array<any>;
	timeSlots: Array<any>;
	variants: Array<IVariant>;
	isCollapsed: boolean;
	showGreenStrip: boolean;
	isToastAnimationShown: boolean;
	trackScrollIntoView: () => void;
}

const ProductCard: React.FC<IProductCard> = memo((props: IProductCard) => {
	const {
		addItemToCartSelections,
		cumulativeFinalPrice,
		groupSize,
		imageUrl,
		isCardSelected,
		isCartUpdateLoading,
		isFlexibleStart,
		isLastCard,
		isPriceFetching,
		isSelectionLoading,
		listingPrice,
		name,
		onDateChange,
		onProductCardSelected,
		openCalendar,
		openPaxSelectionDrawer,
		openProductDetailsDrawer,
		openTimeSelectionDrawer,
		openVariantSelectionDrawer,
		paxValidation,
		priceProfile,
		ratingCount,
		reviewsDetails,
		selectedDate,
		selectedInventoryType,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		shouldShowCardExpandedState,
		sortedVariantList,
		timeSlots,
		tourGroupId,
		variants,
		isCollapsed,
		showGreenStrip,
		isToastAnimationShown,
		trackScrollIntoView,
	} = props;

	const cardRef = useRef<HTMLDivElement>(null);

	const paxTypes = useSelector(getAllPaxTypes);

	useEffect(() => {
		requestAnimationFrame(() => {
			if (!(isCardSelected && cardRef.current)) return;

			const containerRect = cardRef.current.getBoundingClientRect();
			const offset = 70;
			const scrollTopDistance =
				window?.scrollY + containerRect.top - offset;

			animateScroll.scrollTo(scrollTopDistance, {
				smooth: true,
				duration: 350,
			});
		});
	}, [isCardSelected]);

	const formattedPaxString = useMemo(() => {
		if (priceProfile && isCardSelected) {
			return getFormattedPaxString({
				groupSize,
				priceProfile,
				paxValidation,
				selectionMap,
				paxTypes,
			});
		}
		return '';
	}, [groupSize, isCardSelected, paxValidation, priceProfile, selectionMap]);

	const { showRatings, averageRating } = reviewsDetails ?? {};
	const { currencyCode, finalPrice } = listingPrice ?? {};

	const ratingsPresent = averageRating > 0 && ratingCount > 0 && showRatings;
	const productImageImgixURL = getImgixUrl({
		url: imageUrl,
		width: PRODUCT_IMAGE_IMGIX_DIMENSIONS.WIDTH,
		height: PRODUCT_IMAGE_IMGIX_DIMENSIONS.HEIGHT,
	});

	const isOperatingHoursVisible = isFlexibleStart && timeSlots?.length === 1;
	const hideSelectionDropdowns =
		!priceProfile ||
		!paxValidation ||
		isPriceFetching ||
		!selectedTime ||
		timeSlots?.length === 0 ||
		!(selectionMap || groupSize);

	return (
		<ProductCardContainer
			key={tourGroupId}
			$isLastCard={isLastCard}
			$isCollapsed={isCollapsed}
			$isToastAnimationShown={isToastAnimationShown}
			$shouldShowCardExpandedState={shouldShowCardExpandedState}
			ref={cardRef}
		>
			<GreenStrip $show={showGreenStrip}>
				<div className='strip-content'>
					<AerImage
						src={productImageImgixURL}
						className='experience-image'
						alt={name}
						height={PRODUCT_IMAGE_RENDER_DIMENSIONS.HEIGHT}
						width={PRODUCT_IMAGE_RENDER_DIMENSIONS.WIDTH}
						priority
					/>
					<div className='item-added-text'>
						{strings.RECOMMENDATIONS_PAGE.EXPERIENCE_ADDED}
					</div>
					<div className='icon-container'>
						<CheckCircleSVG />
					</div>
				</div>
			</GreenStrip>
			<div
				onClick={onProductCardSelected}
				className='card-content'
				tabIndex={-1}
			>
				<TrackScrollIntoView
					callback={trackScrollIntoView}
					debounceDelay={500}
				>
					<ProductCardUpper>
						<div className='left-section'>
							<RatingsAndReviewContainer>
								<div className='review-container'>
									<div className='candy-star-container'>
										<Conditional if={ratingsPresent}>
											<StarFullSvg
												height={
													STAR_SVG_ICON_DIMENSIONS
												}
												width={STAR_SVG_ICON_DIMENSIONS}
											/>
										</Conditional>
									</div>
									<LP
										className={`ratings-text ${
											showRatings ? '' : 'rating-hidden'
										}`}
									>
										{showRatings
											? averageRating.toFixed(1)
											: strings.CMN_NEW}
									</LP>
								</div>
								<Conditional if={ratingsPresent}>
									<div className='ratings-container'>
										({truncateNumber(ratingCount)})
									</div>
								</Conditional>
							</RatingsAndReviewContainer>
							<ProductName>
								<LH4 className='product-name-title-text'>
									{name}{' '}
								</LH4>
							</ProductName>
							<MoreDetails
								onClick={(event: any) => {
									stopEventPropagation(
										event,
										openProductDetailsDrawer,
									);
								}}
							>
								<LP className='more-details-text'>
									{strings.COMBO_UPSELL.MORE_DETAILS}
								</LP>
								<div className='chevron-down'>
									<ChevronDown />
								</div>
							</MoreDetails>
						</div>
						<div className='right-section'>
							<div className='product-image'>
								<Image
									src={productImageImgixURL}
									className='card-image'
									alt={name}
									height={
										PRODUCT_IMAGE_RENDER_DIMENSIONS.HEIGHT
									}
									width={
										PRODUCT_IMAGE_RENDER_DIMENSIONS.WIDTH
									}
									loading='eager'
									priority
								/>
							</div>
						</div>
					</ProductCardUpper>
				</TrackScrollIntoView>
				<ProductCardExpandedSectionContainer
					$isExpanded={shouldShowCardExpandedState}
				>
					<Conditional if={shouldShowCardExpandedState}>
						<RenderOneOf
							positionalConditions={[
								hideSelectionDropdowns,
								!hideSelectionDropdowns,
							]}
						>
							<ExpandedLoader />
							<div className='expanded-product-card-content'>
								<DatePickerWrapper
									timeSlots={timeSlots}
									sortedTours={sortedVariantList}
									tourGroupId={tourGroupId}
									onDateChange={onDateChange}
									openCalendar={openCalendar}
								/>
								<VariantSelectionSection
									variants={sortedVariantList}
									selectedVariantId={selectedVariantId}
									onVariantSelectionSectionClick={
										openVariantSelectionDrawer
									}
								/>
								<Conditional if={!isOperatingHoursVisible}>
									<TimeSelectionSection
										selectedTime={selectedTime}
										timeSlots={timeSlots}
										variants={variants}
										onTimeSelectionSectionClick={
											openTimeSelectionDrawer
										}
									/>
								</Conditional>
								<PaxSelectionSection
									formattedPaxString={formattedPaxString}
									onPaxSelectionSectionClicked={
										openPaxSelectionDrawer
									}
								/>
								<Conditional if={isOperatingHoursVisible}>
									<OperatingHoursSection
										tourGroupId={String(tourGroupId)}
										selectedTourId={selectedTourId}
										selectedDate={selectedDate}
										selectedInventoryType={
											selectedInventoryType
										}
									/>
								</Conditional>
							</div>
						</RenderOneOf>
					</Conditional>
				</ProductCardExpandedSectionContainer>
				<ProductCardLower
					$isShowingExpandedState={shouldShowCardExpandedState}
				>
					<ProductPriceContainer>
						<LP className='from-text'>
							{!shouldShowCardExpandedState && strings.FROM + ' '}
							<Price
								className='scratch-price'
								currencyCode={currencyCode}
								amount={
									shouldShowCardExpandedState
										? cumulativeFinalPrice
										: finalPrice
								}
							/>
						</LP>

						<Price
							className={`price-text ${
								shouldShowCardExpandedState
									? 'disable-margin-top'
									: ''
							}`}
							currencyCode={currencyCode}
							amount={getDiscountedPrice(
								(shouldShowCardExpandedState
									? cumulativeFinalPrice
									: finalPrice) as number,
							)}
						/>
					</ProductPriceContainer>
					<RenderOneOf
						positionalConditions={[
							shouldShowCardExpandedState,
							!shouldShowCardExpandedState,
						]}
					>
						<ProductAddCTAWrapper
							isLoading={isCartUpdateLoading}
							onClick={addItemToCartSelections}
						>
							<LSpan className='add-cta'>
								{strings.RECOMMENDATIONS_PAGE.ADD}
							</LSpan>
							<LoadingDots
								fill={COLORS.BRAND_COLORS.WHITE}
								width={LOADING_DOTS_SVG_DIMENSIONS.WIDTH}
								height={LOADING_DOTS_SVG_DIMENSIONS.HEIGHT}
								className='loading-dots'
							/>
						</ProductAddCTAWrapper>
						<ProductSelectCTAWrapper
							isSelectionLoading={isSelectionLoading}
							onClick={onProductCardSelected}
							tabIndex={-1}
						>
							<LSpan className='select-cta'>
								{strings.SELECT_PAGE_REVAMP.SELECT_DATE}
							</LSpan>
							<LoadingDots
								fill={COLORS.BRAND_COLORS.PURPS}
								width={LOADING_DOTS_SVG_DIMENSIONS.WIDTH}
								height={LOADING_DOTS_SVG_DIMENSIONS.HEIGHT}
								className='loading-dots'
							/>
						</ProductSelectCTAWrapper>
					</RenderOneOf>
				</ProductCardLower>
			</div>
		</ProductCardContainer>
	);
});

ExpandedLoader.displayName = 'ExpandedLoader';
ProductCard.displayName = 'ProductCard';

export { ProductCard };
