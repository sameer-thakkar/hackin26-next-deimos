import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll } from 'react-scroll';
import Image from 'next/image';
import debounce from 'lodash/debounce';

import { COLORS } from '@headout/fresh-aer';

import { InputStepper } from 'Components/common/crossSell/inputStepper/InputStepper';
import {
	AddOnCardContainer,
	ProductAddCTAWrapper,
	productCardInnerSection,
	productNameTitleText,
	productPrice,
	productSummary,
} from 'Components/common/crossSell/productCard/addOn/styles';
import DangerousHTML from 'Components/common/dangerousHTML';
import LP from 'Components/common/localizedTags/localizedParagraph';
import Price from 'Components/common/price';

import LoadingDots from 'Assets/svg/loadingDots';

import {
	calculateAllowedGuestsNumber,
	checkIsEmptyObject,
	getCumulativeNumberOfGuests,
	getUpdatedAddOnSelectionMap,
} from 'Utils/crossSell/baseUtils';
import type {
	IPriceProfile,
	IProductCardBase,
	ISelectionMap,
	MCrossSellRecommendations,
	TPaxValidation,
} from 'Utils/crossSell/types';
import { getImgixUrl } from 'Utils/imageUtils';
import { getTour } from 'Utils/pricingUtils';
import { getGroupSize, getSelectionMap } from 'Utils/stateUtils';

import { setCartSelectionItemPax } from 'Actions/cart';

import { strings } from 'Constants/strings';

export interface IAddOnProductCardBase
	extends Omit<
		IProductCardBase,
		'isCardExpanded' | 'selectedCardTourGroupId' | 'isCardSelected'
	> {
	shortSummary: MCrossSellRecommendations.IProduct['shortSummary'];
}

interface IAddOnProductCard
	extends Omit<IAddOnProductCardBase, 'selectedCardTourGroupId'> {
	baseExperienceBooking: any;
	baseExperiencePriceProfile: IPriceProfile | null;
	shouldShowCardExpandedState: boolean;
	isSelectionLoading: boolean;
	selectedTourId: string;
	selectionMap: ISelectionMap;
	paxValidation: TPaxValidation | null;
	priceProfile: IPriceProfile | null;
	pricingDetails: any;
	isCardSelected: boolean;
	trackOnPeopleChange: (count: number) => void;
	onProductCardSelected: (count: number) => void;
	addItemToCartSelections: () => void;
	removeItemFromCartSelections: () => void;
}

const PRODUCT_IMAGE_IMGIX_DIMENSIONS = {
	WIDTH: 272,
	HEIGHT: 204,
};
const LOADING_DOTS_SVG_DIMENSIONS = {
	WIDTH: 39,
	HEIGHT: 20,
};
const PRODUCT_IMAGE_RENDER_DIMENSIONS = {
	WIDTH: 136,
	HEIGHT: 102,
};

const AddOnProductCard: React.FC<IAddOnProductCard> = memo(
	({
		addItemToCartSelections,
		imageUrl,
		isSelectionLoading,
		listingPrice,
		name,
		onProductCardSelected,
		removeItemFromCartSelections,
		pricingDetails,
		selectedTourId,
		shortSummary,
		selectionMap,
		shouldShowCardExpandedState,
		baseExperiencePriceProfile,
		baseExperienceBooking,
		tourGroupId,
		priceProfile,
		isCardSelected,
		trackOnPeopleChange,
	}) => {
		const cardRef = useRef<HTMLDivElement>(null);
		const dispatch = useDispatch();

		const { selectionMap: stateSelectionMap, groupSize: stateGroupSize } =
			useSelector(state => ({
				selectionMap: getSelectionMap(state, tourGroupId) ?? {},
				groupSize: getGroupSize(state, tourGroupId),
			}));

		const minimumPax = useMemo(() => {
			if (
				shouldShowCardExpandedState &&
				selectedTourId &&
				pricingDetails
			) {
				return getTour(pricingDetails, selectedTourId)?.minPax ?? 1;
			}
			return 1;
		}, [shouldShowCardExpandedState, selectedTourId, pricingDetails]);

		const maximumPax = useMemo(() => {
			if (baseExperiencePriceProfile && baseExperienceBooking) {
				return calculateAllowedGuestsNumber(
					pricingDetails,
					selectedTourId,
					baseExperienceBooking,
					baseExperiencePriceProfile,
				);
			}

			return 5;
		}, [
			baseExperienceBooking,
			baseExperiencePriceProfile,
			pricingDetails,
			selectedTourId,
		]);

		const initialStepperValue = useMemo(() => {
			if (!isCardSelected) return;
			if (
				(!checkIsEmptyObject(stateSelectionMap) ||
					stateGroupSize > 0) &&
				priceProfile
			) {
				return getCumulativeNumberOfGuests({
					groupSize: stateGroupSize,
					selectionMap: stateSelectionMap,
					priceProfile,
				});
			}

			return maximumPax;
		}, [
			isCardSelected,
			stateSelectionMap,
			stateGroupSize,
			priceProfile,
			maximumPax,
		]);

		const { finalPrice, currencyCode } = listingPrice;
		const productImageImgixURL = useMemo(
			() =>
				getImgixUrl({
					url: imageUrl,
					width: PRODUCT_IMAGE_IMGIX_DIMENSIONS.WIDTH,
					height: PRODUCT_IMAGE_IMGIX_DIMENSIONS.HEIGHT,
				}),
			[imageUrl],
		);

		useEffect(() => {
			if (!isCardSelected || !cardRef.current) return;
			const offset = 70;
			const scrollTopDistance =
				window.scrollY +
				cardRef.current.getBoundingClientRect().top -
				offset;
			animateScroll.scrollTo(scrollTopDistance, {
				smooth: true,
				duration: 350,
			});
		}, [isCardSelected]);

		useEffect(() => {
			if (
				!shouldShowCardExpandedState ||
				checkIsEmptyObject(selectionMap)
			)
				return;
			const debouncedAddToCart = debounce(addItemToCartSelections, 300);
			debouncedAddToCart();
			return () => debouncedAddToCart.cancel();
		}, [
			selectionMap,
			shouldShowCardExpandedState,
			addItemToCartSelections,
		]);

		const onItemValueChanged = useCallback(
			(value: number) => {
				if (!priceProfile) return;

				const updatedSelectionMap = getUpdatedAddOnSelectionMap({
					selectionMap,
					priceProfile,
					updatedValue: value,
				});
				dispatch(
					setCartSelectionItemPax({
						groupSize: 0,
						id: String(tourGroupId),
						selectionMap: updatedSelectionMap,
						pricing: pricingDetails,
					}),
				);
				trackOnPeopleChange(value);
			},
			[
				priceProfile,
				selectionMap,
				dispatch,
				tourGroupId,
				pricingDetails,
				trackOnPeopleChange,
			],
		);

		const onAddOnCardTapped = useCallback(() => {
			onProductCardSelected(maximumPax);
		}, [maximumPax, onProductCardSelected]);

		const debouncedOnItemValueChanged = useMemo(
			() => debounce(onItemValueChanged, 300),
			[onItemValueChanged],
		);

		return (
			<AddOnCardContainer ref={cardRef}>
				<div className={productCardInnerSection}>
					<div className='left-section'>
						<LP className={productNameTitleText}>{name}</LP>
						<div className={productSummary}>
							<DangerousHTML
								html={shortSummary}
								className='summary-content notranslate'
							/>
						</div>
						<div className={productPrice}>
							<Price
								className='price-text'
								currencyCode={currencyCode}
								amount={finalPrice}
							/>
						</div>
					</div>
					<div className='right-section'>
						<div className='product-image'>
							<Image
								src={productImageImgixURL}
								className='card-image'
								alt={name}
								height={PRODUCT_IMAGE_RENDER_DIMENSIONS.HEIGHT}
								width={PRODUCT_IMAGE_RENDER_DIMENSIONS.WIDTH}
								loading='eager'
								priority
							/>
						</div>
						<ProductAddCTAWrapper
							isLoading={isSelectionLoading}
							shouldShowExpandedState={
								shouldShowCardExpandedState
							}
							tabIndex={-1}
						>
							<span
								className='add-cta'
								onClick={onAddOnCardTapped}
							>
								{strings.RECOMMENDATIONS_PAGE.ADD}
							</span>
							<LoadingDots
								fill={COLORS.BRAND_COLORS.PURPS}
								width={LOADING_DOTS_SVG_DIMENSIONS.WIDTH}
								height={LOADING_DOTS_SVG_DIMENSIONS.HEIGHT}
								className='loading-dots'
							/>
							<div className='input-stepper'>
								{shouldShowCardExpandedState && (
									<InputStepper
										minValue={minimumPax}
										maxValue={maximumPax}
										initial={initialStepperValue}
										onBelowLimit={
											removeItemFromCartSelections
										}
										onValueChange={
											debouncedOnItemValueChanged
										}
									/>
								)}
							</div>
						</ProductAddCTAWrapper>
					</div>
				</div>
			</AddOnCardContainer>
		);
	},
);

AddOnProductCard.displayName = 'AddOnProductCard';

export { AddOnProductCard };
