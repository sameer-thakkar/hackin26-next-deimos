import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import noop from 'lodash/noop';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { Button, getFontDetailsByLabel, TextBlock } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import PriceBlock from 'Components/common/priceBlock';
import TourSchedule from 'Components/desktop/tourSchedule';

import { InfoIcon, TickSvg } from 'Assets/svg/selectScreen';

import useOnScreen from 'Hooks/useOnScreen';
import useWindowSize from 'Hooks/useWindowSize';
import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getSelectedInventoryDiscount,
} from 'Utils/bookingFlowUtils';
import dayjs from 'Utils/dayjsUtil';
import { getListingPrice } from 'Utils/pricingUtils';
import {
	getPricing,
	getProduct,
	getSelectedVariantId,
	getTourOrdering,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { fetchPricingForRange } from 'Thunks/pricing';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ReactMarkdownRenderer } from './reactMarkdownRenderer';

export const TourItemWrapper = styled.div<{ hideBody: boolean }>`
	padding: 1.6rem;
	position: relative;
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.8rem;
	${({ hideBody }) =>
		hideBody
			? 'display: flex; flex-direction: column'
			: 'display: grid; grid-template-rows:1fr var(--tour-card-height, auto)'};
	grid-row-gap: 1.6rem;
	align-content: start;
	&.default-auto-height {
		grid-template-rows: 1fr auto;
	}
`;

export const PriceWrapper = styled.div<{ isAvailable?: boolean }>`
	${({ isAvailable }) => (isAvailable ? `` : `filter: grayscale(1);`)};
	.tour-scratch-price {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}
	.tour-price {
		color: ${({ isAvailable }) =>
			isAvailable ? colors.GREY_DS.G2 : colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const ButtonWrapper = styled.div`
	.tick-svg {
		width: 1.6rem;
		height: 1.6rem;
		path {
			stroke: ${colors.PURPS};
		}
	}
`;

const SoldoutText = styled.div`
	color: ${colors.GREY_DS.G2};
	text-transform: capitalize;
	margin-bottom: -0.4rem;
`;

const ClosestAvailableCTA = styled.div<{ $isInTitle?: boolean }>`
	cursor: pointer;
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.4rem;
	align-items: center;
	justify-content: left;
	color: ${colors.PEACHY_ORANGE};
	margin: ${({ $isInTitle }) => $isInTitle && '0.8rem 0 0'};
	text-decoration-line: ${({ $isInTitle }) => $isInTitle && 'underline'};
	svg {
		height: 1.6rem;
		width: 1.6rem;
		path {
			stroke: ${colors.PEACHY_ORANGE};
		}
	}
`;

export const CardHead = styled.div<{ hideBody: boolean }>`
	display: grid;
	grid-row-gap: 1.6rem;
	grid-template-rows: auto auto 1fr;
	flex-grow: ${({ hideBody }) => hideBody && 1};
`;

const PriceCTAWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
	align-self: end;
`;

const Body = styled.div`
	grid-row-gap: 1.6rem;
	display: grid;
	align-items: start;
	height: max-content;
`;

type INextAvailableBoosterProps = {
	handleNonAvailableTour: () => void;
	closestAvailable: any;
	isInTitle?: boolean;
};

const NextAvailableBooster = ({
	handleNonAvailableTour,
	closestAvailable,
	isInTitle,
}: INextAvailableBoosterProps) => (
	<ClosestAvailableCTA
		$isInTitle={isInTitle}
		onClick={handleNonAvailableTour}
	>
		<InfoIcon />
		<TextBlock
			as='span'
			color={colors.PEACHY_ORANGE}
			className='block'
			typeSetLabel={
				isInTitle
					? TYPE_LABELS.UI_LABEL_SMALL
					: TYPE_LABELS.UI_LABEL_SMALL_HEAVY
			}
		>
			{`${
				closestAvailable?.isFutureDate
					? strings.NEXT_AVAILABLE
					: strings.PREV_AVAILABLE
			} ${closestAvailable?.closestAvailableDate}`}
		</TextBlock>
	</ClosestAvailableCTA>
);

const TourItemElements = ({
	id,
	selectedDate,
	setClosestAvailableDate,
	closestAvailable,
	onClosestAvailableClick,
	tour,
	isAvailable,
	inventory,
	currency,
	tourId,
	variantId,
	onTourItemClick,
	selectedVariantId,
	hasOtherPrices,
	scheduleInventory,
	pricing,
	tourOrdering,
	isOpenDated,
	product,
	index,
	lang,
	hideVariantDetails = false,
	preventScroll = false,
	isInGuidedTourPopup = false,
	variantName,
	fetchInventory = true,
}: any) => {
	const { variantInfo, variantName: name } = tour || {};
	const emptyLinesTrimmedVariantInfo = variantInfo?.replace(
		/^\s*[\r\n]/gm,
		'',
	);
	const finalVariantInfo = emptyLinesTrimmedVariantInfo
		?.trim()
		?.startsWith('<li>')
		? `<ul>${emptyLinesTrimmedVariantInfo}</ul>`
		: emptyLinesTrimmedVariantInfo;
	const contentRef = useRef<HTMLDivElement | null>(null);
	const tourItemRef = useRef<HTMLDivElement | null>(null);
	const { width: windowWidth } = useWindowSize();
	const isSelected = selectedVariantId === variantId;
	const showClosestAvailable =
		!isAvailable && !isOpenDated && closestAvailable?.closestAvailableDate;
	const [isVisibilityTracked, setTrackVisibility] = useState(false);

	const isOnScreen = useOnScreen({ ref: tourItemRef });

	useLayoutEffect(() => {
		// this effect sets the content height across all cards, to make
		// all cards consistent. at the time, i exhausted all CSS only methods.
		// default-auto-height className ensures clientHeight calculated is not contentHeight from prev render.
		if (typeof window === 'undefined' || !tourItemRef?.current) return;
		tourItemRef?.current?.classList?.add('default-auto-height');
		const prevMaxHeight =
			parseFloat(
				document.documentElement.style.getPropertyValue(
					'--tour-card-height',
				),
			) || 0;
		const currentHeight = contentRef.current
			?.clientHeight as unknown as number;

		if (currentHeight > prevMaxHeight)
			document.documentElement.style.setProperty(
				'--tour-card-height',
				`${currentHeight}px`,
			);
		tourItemRef?.current?.classList?.remove('default-auto-height');
	}, [contentRef, windowWidth, selectedDate]);

	const CTA_TEXT = isAvailable
		? isSelected
			? strings.SELECTED
			: strings.CMN_SELECT?.toLowerCase()
		: strings.NOT_AVAILABLE;

	useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: isInGuidedTourPopup
					? 'Select Page Popup Variant Card Visible'
					: 'Tour Card Visible',
				[ANALYTICS_PROPERTIES.TID]: tourId,
				[ANALYTICS_PROPERTIES.VID]: variantId,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.RANKING]:
					tourOrdering?.indexOf(tourId) + 1,
			});
			setTrackVisibility(true);
		}
	}, [isOnScreen]);

	const onTourSelect = () => {
		if (isAvailable) {
			const { startDate, startTime } = scheduleInventory;
			if (isSelected) {
				onTourItemClick(null, null, startDate, null, null, true);
			} else {
				onTourItemClick(
					tourId,
					variantId,
					startDate,
					startTime,
					null,
					true,
				);
			}

			const discount = getSelectedInventoryDiscount({
				pricing,
				tourId: Number(tourId),
				date: startDate,
			});

			trackEvent({
				eventName: isInGuidedTourPopup
					? 'Select Page Popup Variant Selected'
					: 'Variant Card Clicked',
				[ANALYTICS_PROPERTIES.TID]: tourId,
				[ANALYTICS_PROPERTIES.VID]: variantId,
				[ANALYTICS_PROPERTIES.DISCOUNT]: Boolean(discount),
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			});
		}
	};

	const scrollToTop = () =>
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});

	const handleNonAvailableTour = () => {
		const { closestAvailableStrDate } = closestAvailable;
		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});

		onClosestAvailableClick({
			dateSelected: closestAvailableStrDate,
			prevDate: closestAvailableStrDate,
		});

		if (selectedDate !== closestAvailableStrDate) {
			setClosestAvailableDate({ id, date: closestAvailableStrDate });
		}
		if (!preventScroll) scrollToTop();
	};

	const dispatch = useDispatch();

	useLayoutEffect(() => {
		if (
			fetchInventory &&
			showClosestAvailable &&
			closestAvailable &&
			!inventory
		) {
			dispatch(
				fetchPricingForRange({
					productId: id,
					variantId: variantId,
					lang: lang,
					shouldSkipEarlyReturn: true,
					fromDate: closestAvailable?.closestAvailableStrDate,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [showClosestAvailable, closestAvailable, inventory]);

	return (
		<TourItemWrapper hideBody={hideVariantDetails} ref={tourItemRef}>
			<CardHead hideBody={hideVariantDetails}>
				<TextBlock
					as='h3'
					className='block'
					typeSetLabel={
						hideVariantDetails
							? TYPE_LABELS.HEADING_PRODUCT_CARD
							: TYPE_LABELS.HEADING_SMALL
					}
				>
					{variantName ? variantName : name}
					<Conditional
						if={hideVariantDetails && showClosestAvailable}
					>
						<NextAvailableBooster
							handleNonAvailableTour={handleNonAvailableTour}
							closestAvailable={closestAvailable}
							isInTitle={hideVariantDetails}
						/>
					</Conditional>
				</TextBlock>
				<Conditional if={!isInGuidedTourPopup}>
					<div className='descriptors'>
						<TourSchedule
							tour={tour}
							inventory={scheduleInventory}
						/>
					</div>
				</Conditional>

				<PriceCTAWrapper>
					<PriceWrapper isAvailable={isAvailable}>
						<PriceBlock
							listingPrice={getListingPrice(
								inventory,
								currency,
								hasOtherPrices,
							)}
							showSavings
							// @ts-expect-error TS(2740): Type 'Element' is missing the following properties... Remove this comment to see the full error message
							noPriceFallback={
								<SoldoutText>
									<TextBlock
										className='block'
										typeSetLabel={TYPE_LABELS.HEADING_XS}
									>
										{strings.CMN_SOLD_OUT?.toLowerCase()}
									</TextBlock>
								</SoldoutText>
							}
						/>
					</PriceWrapper>
					<ButtonWrapper>
						<Button
							size='small'
							color='purps'
							icon={
								isSelected ? (
									<TickSvg className='tick-svg' />
								) : null
							}
							iconPosition='front'
							variant={
								isAvailable && isSelected
									? 'tertiary'
									: 'secondary'
							}
							disabled={!isAvailable}
							text={capitalizeFirstLetter(CTA_TEXT)}
							onClick={isAvailable ? onTourSelect : noop}
							aria-label='Select'
							aria-disabled={!isAvailable}
							aria-pressed={isSelected}
							width={isInGuidedTourPopup ? '22rem' : undefined}
						/>
					</ButtonWrapper>
				</PriceCTAWrapper>
			</CardHead>
			<Conditional if={!hideVariantDetails}>
				<Body ref={contentRef}>
					<Conditional if={showClosestAvailable}>
						<NextAvailableBooster
							handleNonAvailableTour={handleNonAvailableTour}
							closestAvailable={closestAvailable}
						/>
					</Conditional>
					<Conditional if={finalVariantInfo}>
						<ReactMarkdownRenderer
							markdown={finalVariantInfo}
							hasTopBorder
						/>
					</Conditional>
				</Body>
			</Conditional>
		</TourItemWrapper>
	);
};

TourItemElements.propTypes = {
	id: PropTypes.string,
	tour: PropTypes.object,
	inventory: PropTypes.object, // can be null also
	isAvailable: PropTypes.bool,
	tourId: PropTypes.string.isRequired,
	variantId: PropTypes.string.isRequired,
	closestAvailable: PropTypes.object,
	currency: PropTypes.object.isRequired,
	onTourItemClick: PropTypes.func.isRequired,
	selectedDate: PropTypes.string.isRequired,
	selectedTime: PropTypes.string,
	setClosestAvailableTime: PropTypes.func,
	setClosestAvailableDate: PropTypes.func,
	isSelected: PropTypes.bool,
	isOpenDated: PropTypes.bool,
};

const mapStateToProps = (state: any, ownProps: any) => {
	const selectedVariantId =
		ownProps.selectedVariantId ?? getSelectedVariantId(state, ownProps.id);
	const pricing = getPricing(state, ownProps.id);
	const product = getProduct(state, ownProps.id);
	const tourOrdering = getTourOrdering(state, ownProps.id);

	return {
		selectedVariantId,
		pricing,
		product,
		tourOrdering,
	};
};

const TourItem = connect(mapStateToProps, null)(TourItemElements);

export default TourItem;
