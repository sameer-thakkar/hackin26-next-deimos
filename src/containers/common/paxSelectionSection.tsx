import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import { useRouter } from 'next/router';
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer/src/constants/colors';

import BookPageBanner, { StyledBanner } from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import GroupSelection from 'Components/common/groupSelection';
import {
	AdditionalFees,
	FeeText,
	FeeValue,
} from 'Components/desktop/bookingItineraryCard/components/additionalFees';
import { BookingStateContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { useDiscountContext } from 'Components/desktop/bookingItineraryCard/hooks/useDiscountContext';
import PersonSelection from 'Components/desktop/personSelection';

import { Lightning } from 'Assets/svg/checkout/Lightning';

import { trackEvent } from 'Utils/analytics';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getExtraChargesList } from 'Utils/breakupUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { getTour } from 'Utils/pricingUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { setBookingPeople } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { AVAILABILITY_TYPE, PROFILE_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const popinAnimation = keyframes`
	from { 
		max-height: 0;
		overflow: hidden;
	}
	to {
		max-height: 100rem;
		overflow: visible;
	}
`;

const PaxSelectionContainer = styled.div`
	animation: ${popinAnimation} 300ms ease-in-out forwards;
	margin-bottom: -2rem;
	${StyledBanner} {
		margin: 0.25rem 0 2rem !important;
		max-width: 100%;
		.markdown-container {
			width: 100%;
		}
	}
`;

const Section = styled.div`
	margin-top: 0.625rem;
`;

const TitleText = styled.div`
	display: grid;
	row-gap: 0.25rem;
	margin-bottom: 1.75rem;
	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY['44']};
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}

	.select-description {
		color: ${colors.GREY_DS.G4};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const BreakupWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: -3.75rem;
	width: 100%;
`;

const DiscountWrapper = styled.div`
	padding: 1.25rem 0;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	background-image: repeating-linear-gradient(
			0deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			90deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			180deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			270deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		);
	background-size: 0 100%, 100% 1px, 0 100%, 100% 0;
	background-position: 0 0, 0 0, 100% 0, 0 100%;
	background-repeat: no-repeat;
	${FeeText} {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		color: ${COLORS.GRAY.G2};
	}
	${FeeValue} {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
		color: ${COLORS.GRAY.G2};
	}
`;

const DiscountItem = styled.div<{ $isLoading?: boolean }>`
	display: flex;
	justify-content: space-between;
	.discount-desc {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)}
		color: ${COLORS.TEXT.OKAY_GREEN_3};
	}
	.discount-amt {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)}
		color: ${COLORS.TEXT.OKAY_GREEN_3};
		position: relative;
		${({ $isLoading }) =>
			$isLoading
				? `&::after {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeIn 100ms ease-in-out forwards;
				}`
				: `&::before {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeOut 100ms ease-in-out forwards;
				}`};
	}
`;

const TotalPayableWrapper = styled.div<{ $isLoading: boolean }>`
	@keyframes loaderFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes loaderFadeOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	padding: 1.5rem 0;
	display: flex;
	justify-content: space-between;
	border-top: 0.0625rem solid ${COLORS.GRAY.G7};
	.description {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		color: ${COLORS.GRAY.G2};
	}
	.total-payable-price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		color: ${COLORS.GRAY.G2};
		position: relative;
		${({ $isLoading }) =>
			$isLoading
				? `&::after {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeIn 100ms ease-in-out forwards;
				}`
				: `&::before {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeOut 100ms ease-in-out forwards;
				}`};
	}
`;

const GroupSelectionWrapper = styled.div`
	margin: -0.5rem 0 1.5rem;
`;

const RenderSeatsInfoWrapper = styled.div`
	display: flex;
	margin: -1.25rem 0 1.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	color: ${colors.GREY_DS.G2};
`;

type TDiscountDetailProps = {
	discountLabel: string;
	discountAmt: number | null;
	discountAmtString: string;
	isLoading?: boolean;
};

const DiscountDetail = ({
	discountLabel,
	discountAmt,
	discountAmtString,
	isLoading,
}: TDiscountDetailProps) => {
	if (!discountAmt || discountAmt <= 0) return null;
	return (
		<DiscountItem $isLoading={isLoading}>
			<div className='discount-desc'>{discountLabel}</div>
			<div className='discount-amt'>{discountAmtString}</div>
		</DiscountItem>
	);
};

type RenderSeatsInfoProps = {
	id: any;
};

const RenderSeatsInfo = ({ id }: RenderSeatsInfoProps) => {
	const { booking, pricing } = useSelector(state => ({
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
	}));
	const inventory = getSelectedInventory(pricing, booking);
	if (!inventory) return null;
	const { paxAvailability } = inventory;
	const { availability } = paxAvailability?.[0] || {};
	const remaining = paxAvailability?.reduce(
		(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
		0,
	);

	let remainingText = null;

	if (availability !== AVAILABILITY_TYPE.LIMITED) return null;

	if (remaining > 20) {
		remainingText = strings.CVRB.SELL_OUT_SOON;
	} else if (remaining > 1) {
		remainingText = strings.formatString(
			strings.VPVI_TICKETS_LEFT,
			remaining,
		);
	} else if (remaining === 1) {
		remainingText = strings.VPVI_TICKET_LEFT;
	}
	if (
		paxAvailability?.length > 1 &&
		(paxAvailability as PaxAvailability[]).find(
			availability => availability.remaining <= 20,
		)
	)
		return null;

	return (
		<RenderSeatsInfoWrapper>
			<Lightning />
			{remainingText}
		</RenderSeatsInfoWrapper>
	);
};

interface IEventsTrackerRef {
	paxBannerEventTracked?: boolean;
	componentLoadedTracked?: boolean;
}

const PaxSelectionSection = () => {
	const { query } = useRouter();
	const eventsTrackerRef = useRef<IEventsTrackerRef>({});
	const containerRef = useRef<HTMLDivElement | null>(null);
	const { id } = query;

	const {
		booking,
		isCombo,
		personSelectionProps,
		profileType,
		groupSelectionProps,
		pricing,
		tour,
		breakup,
		checkoutMetadata,
	} = useSelector(state => {
		const booking = getBooking(state, id);
		const pricing = getPricing(state, id);
		const { selectionMap = {}, groupSize = 0 } = booking;
		const isCombo = isComboVariant(pricing, booking?.selectedVariantId);
		const product = getProduct(state, id);
		const priceProfile = getPriceProfile(pricing, booking);
		const {
			priceProfileType: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile ?? {};
		const inventory = getSelectedInventory(pricing, booking);
		const { paxValidation, paxAvailability, tourId } = inventory ?? {};
		const { currency } = product;
		const tour = getTour(pricing, tourId);

		const personSelectionProps = {
			finalProfilePersons,
			paxValidation,
			paxAvailability,
			selectionMap: selectionMap ?? {},
			currency,
			tour,
		};
		const groupSelectionProps = {
			finalProfileGroups,
			paxValidation,
			paxAvailability,
			groupSize,
			currency,
			tour,
		};

		const breakup = getBreakup(state, id);
		const checkoutMetadata = getCheckoutMetadataById({ state, id });
		return {
			booking,
			isCombo,
			pricing,
			personSelectionProps,
			profileType,
			groupSelectionProps,
			tour,
			breakup,
			checkoutMetadata,
		};
	});
	const dispatch = useDispatch();

	const {
		hasFeeDiscountSection,
		inventoryDiscount,
		discountLabel,
		inventoryDiscountAsString,
		walletCreditsUsed,
		walletCreditsAsString,
		promoCodeDiscount,
		promoCodeLabel,
		discountAsString,
		membershipDiscount,
		membershipDiscountAsString,
		membershipDiscountLabel,
	} = useDiscountContext();

	const { priceAsString } = useBreakupContext();

	const onPeopleChange = ({ id, pricing, people }: any) => {
		dispatch(setBookingPeople({ id, pricing, people }));
		dispatch(
			fetchBreakup({ id, booking: { ...booking, ...people }, pricing }),
		);
	};

	const extraChargesList = getExtraChargesList(breakup);

	const {
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
		fetchingBreakup,
	} = booking;

	useEffect(() => {
		const isPaxSelectionReady =
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			selectedVariantId &&
			Object.keys(selectionMap ?? {}).length;
		const { paxBannerEventTracked } = eventsTrackerRef.current;
		if (tour?.minPax > 1 && !paxBannerEventTracked && isPaxSelectionReady) {
			eventsTrackerRef.current.paxBannerEventTracked = true;
			trackEvent({
				eventName: ANALYTICS_EVENTS.MIN_PAX_BANNER_VIEWED,
				[ANALYTICS_PROPERTIES.BANNER_TYPE]: 'Minimum pax required',
			});
		}
	}, [
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		tour?.minPax,
	]);

	const scrollToCenter = () => {
		const containerEl = containerRef.current;
		if (!containerEl) return;
		const containerRect = (containerEl as any).getBoundingClientRect();
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const scrollPosition = scrollTopDistance - 204.5;
		reactScroll.scrollTo(scrollPosition);
	};

	useEffect(() => {
		const { componentLoadedTracked } = eventsTrackerRef.current;
		const isPaxSelectionReady =
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			selectedVariantId &&
			Object.keys(selectionMap ?? {}).length;
		if (!isPaxSelectionReady) return;
		if (!componentLoadedTracked) {
			(eventsTrackerRef.current as any).componentLoadedTracked = true;
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
					'Pax Selection Component',
			});
		}
	}, [
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
	]);

	useEffect(() => {
		scrollToCenter();
	}, []);

	const onPersonSelectionChange = (selectionMap: any) => {
		const { groupSize } = groupSelectionProps;
		const people = {
			selectionMap,
			groupSize,
		};
		onPeopleChange({ people, pricing, id });
	};

	const onGroupSelectionChange = (groupSize: any) => {
		const { selectionMap } = personSelectionProps;
		const people = {
			selectionMap,
			groupSize,
		};

		onPeopleChange({ people, pricing, id });
	};

	if (isCombo) return null;

	if (!selectedDate || !selectedTime || !selectedTourId || !selectedVariantId)
		return null;

	let paxSelector = null;
	if (profileType === PROFILE_TYPE.PER_PERSON) {
		paxSelector = (
			<Section>
				<PersonSelection
					{...personSelectionProps}
					// @ts-expect-error TS(2769): No overload matches this call.
					tourGroupId={id}
					onPersonSelectionChange={onPersonSelectionChange}
					hideValidationText
				/>
			</Section>
		);
	}
	if (profileType === PROFILE_TYPE.PER_GROUP) {
		paxSelector = (
			<GroupSelectionWrapper>
				<GroupSelection
					{...groupSelectionProps}
					onGroupSizeChange={onGroupSelectionChange}
				/>
			</GroupSelectionWrapper>
		);
	}

	const paxSelectionInfo = getPaxSelectionDataByTourId({
		checkoutMetadata,
		tourId: selectedTourId,
	});

	return (
		<>
			<PaxSelectionContainer ref={containerRef}>
				<TitleText>
					<span className='select-text'>{strings.GUESTS}</span>
					<Conditional if={tour?.minPax > 1}>
						<span className='select-description'>
							{strings.formatString(
								strings.MIN_PAX_MESSAGE,
								tour?.minPax ?? '',
							)}
						</span>
					</Conditional>
				</TitleText>
				<RenderSeatsInfo id={id} />
				<Conditional if={!!paxSelectionInfo}>
					<BookPageBanner
						showHeading={false}
						markdown={paxSelectionInfo}
					/>
				</Conditional>
				{paxSelector}
			</PaxSelectionContainer>
			<BreakupWrapper>
				<Conditional if={extraChargesList?.length}>
					<DiscountWrapper>
						<AdditionalFees
							breakup={breakup}
							isLoading={fetchingBreakup}
						/>
					</DiscountWrapper>
				</Conditional>
				<Conditional if={hasFeeDiscountSection}>
					<DiscountWrapper>
						<DiscountDetail
							isLoading={fetchingBreakup}
							discountLabel={discountLabel}
							key={discountLabel}
							discountAmtString={`- ${inventoryDiscountAsString}`}
							discountAmt={inventoryDiscount}
						/>
						<DiscountDetail
							isLoading={fetchingBreakup}
							discountLabel={strings.PMPCMN_WALLET_USED}
							key={strings.PMPCMN_WALLET_USED}
							discountAmtString={`- ${walletCreditsAsString}`}
							discountAmt={walletCreditsUsed}
						/>
						<DiscountDetail
							isLoading={fetchingBreakup}
							discountLabel={promoCodeLabel}
							key={promoCodeLabel}
							discountAmtString={`- ${discountAsString}`}
							discountAmt={promoCodeDiscount}
						/>
						<DiscountDetail
							isLoading={fetchingBreakup}
							discountLabel={membershipDiscountLabel}
							key={membershipDiscountLabel}
							discountAmtString={`- ${membershipDiscountAsString}`}
							discountAmt={membershipDiscount}
						/>
					</DiscountWrapper>
				</Conditional>
				<TotalPayableWrapper $isLoading={fetchingBreakup}>
					<div className='description'>
						{strings.CP_TOTAL_PAYABLE}
					</div>
					<div className='total-payable-price'>{priceAsString}</div>
				</TotalPayableWrapper>
			</BreakupWrapper>
		</>
	);
};

const BookingPaxSelectionSectionContextWrapper = () => {
	return (
		<BookingStateContext>
			<PaxSelectionSection />
		</BookingStateContext>
	);
};

export default BookingPaxSelectionSectionContextWrapper;
