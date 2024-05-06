import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { Chevron } from 'Assets/commonSvgs';
import { PaxIcon } from 'Assets/svg/paxIcon';
import { SelectCalendar } from 'Assets/svg/selectCalendar';
import { SelectionCalendar } from 'Assets/svg/selectionCalendar';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { getPriceProfile, getTotalGuestCount } from 'Utils/bookingUtils';
import { getHumanReadableDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import {
	getCurrenciesMap,
	getCurrentLanguageCode,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_STAGES, PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { AvailabilityContainer, CardHeader, SelectionList } from '../../styles';
import { AnimatedCard } from '../animatedCard';

import { Price } from './price';
import { SelectionItem } from './selectionItem';
import { TimeSelection } from './timeSelection';
import { Title } from './title';
import { SelectionSectionProps } from './types';

const SelectionSection: React.FC<SelectionSectionProps> = ({
	tgid,
	tour,
	booking,
	isSelected,
	listingPrice,
	isMoreDetailsExpanded,
	cardIndex,
}) => {
	const { selectedTourId, selectedDate, selectedTime, selectionMap } =
		booking;

	const cardRef = useRef(null) as any;
	const { tourId, variantId } = tour;

	const { currenciesMap, language, pricing } = useSelector(state => {
		return {
			currenciesMap: getCurrenciesMap(state),
			language: getCurrentLanguageCode(state),
			pricing: getPricing(state, tgid),
		};
	});

	const isPriceFetchInProgress = useSelector(state =>
		getPriceFetchingStatus(state, tgid),
	);
	const { changeBookingState, toggleCalendar } = useVariantCard();
	const dispatch = useDispatch();

	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;

	const { closestAvailable, inventory, showClosestAvailable } = tour;

	useLayoutEffect(() => {
		if (closestAvailable && !inventory && !isPriceFetchInProgress) {
			dispatch(
				fetchPricingForRange({
					productId: tgid,
					variantId: variantId,
					lang: language,
					shouldSkipEarlyReturn: true,
					fromDate: closestAvailable?.closestAvailableStrDate,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [
		showClosestAvailable,
		closestAvailable,
		inventory,
		variantId,
		dispatch,
		tgid,
		language,
		isPriceFetchInProgress,
	]);

	useEffect(() => {
		if (!cardRef.current) return;
		if (tourId != selectedTourId) {
			cardRef.current.toggleOpen(false);
		}
		if (tourId == selectedTourId) {
			cardRef.current.toggleOpen(true);
		}
	}, [tourId, selectedTourId, cardRef]);

	const getVariantDetails = () => {
		return (
			<>
				<Title
					isUnavailable={tour?.closestAvailable || !listingPrice}
					isSelected={isSelected}
				>
					{tour?.tour?.variantName}
				</Title>
				<Conditional if={tour?.closestAvailable}>
					<AvailabilityContainer
						onClick={() => {
							notify.show(
								`${strings.VP_DATE_CHANGED} ${tour?.closestAvailable?.closestAvailableDate}`,
								'warning',
								3000,
							);
							dispatch(
								setBookingDate({
									id: tgid,
									date: tour?.closestAvailable
										?.closestAvailableStrDate,
								}),
							);
						}}
					>
						<div className='calendar-icon'>
							<SelectionCalendar />
						</div>
						<span>
							{`${
								tour?.closestAvailable?.isFutureDate
									? strings.NEXT_AVAILABLE
									: strings.PREV_AVAILABLE
							} ${tour?.closestAvailable?.closestAvailableDate}`}
						</span>
						<div className='chevron-icon'>
							<Chevron
								strokeColor={colors.BEACH}
								orientation='right'
								height='12px'
								width='12px'
							/>
						</div>
					</AvailabilityContainer>
				</Conditional>
				<Price
					currenciesMap={currenciesMap}
					listingPrice={listingPrice}
					lang={language}
					isUnavailable={tour?.closestAvailable}
				/>
			</>
		);
	};

	const getPaxText = () => {
		const guestCount = getTotalGuestCount(booking);
		if (guestCount) {
			const helperString =
				guestCount > 1
					? strings.NEW_SELECT_PAGE.GUESTS
					: strings.NEW_SELECT_PAGE.GUEST;
			return `${guestCount} ${helperString}`;
		}

		return strings.NEW_SELECT_PAGE.SELECT_PAX;
	};

	const getSelectionDetails = () => {
		return (
			<SelectionList $isSelected={isSelected}>
				<SelectionItem
					icon={SelectCalendar}
					text={getHumanReadableDate(selectedDate) as string}
					disabled={false}
					onClick={(e: React.MouseEvent<HTMLDivElement>) => {
						e.stopPropagation();
						toggleCalendar(true);
						trackEvent({
							eventName: 'Variant Card Field Clicked',
							'Field Name': 'Date',
							Ranking: cardIndex + 1,
						});
					}}
				/>
				<TimeSelection
					selectedDate={selectedDate}
					changeBookingState={changeBookingState}
					selectedTime={selectedTime}
					tour={tour}
					pricing={pricing}
					tgid={tgid}
					selectedTourId={selectedTourId}
					isSelected={isSelected}
					cardIndex={cardIndex}
				/>
				<SelectionItem
					icon={() => <PaxIcon disabled={!selectedTime} />}
					disabled={!selectedTime}
					onClick={(e: any) => {
						e.stopPropagation();
						changeBookingState(BOOKING_STAGES.PAX_SELECTION);
						trackEvent({
							eventName: 'Variant Card Field Clicked',
							'Field Name': 'Pax',
							Ranking: cardIndex + 1,
						});
					}}
					text={getPaxText()}
					isNextTab={
						selectedTime && profileType === PROFILE_TYPE.PER_PERSON
							? selectionMap &&
							  !Object?.keys(selectionMap)?.length
							: !booking?.groupSize
					}
				/>
			</SelectionList>
		);
	};

	const clearBookingSelection = useCallback(() => {
		dispatch(
			setBookingTime({ id: tgid, time: null, defaultSelection: false }),
		);
		dispatch(
			setBookingPeople({
				id: tgid,
				pricing: pricing,
				people: {
					selectionMap: null,
					groupSize: null,
					defaultSelection: true,
				},
			}),
		);
	}, [dispatch, tgid, pricing]);

	const onCardSelection = useCallback(() => {
		if (tour?.closestAvailable || !listingPrice) return;
		clearBookingSelection();
		dispatch(
			setBookingTourId({
				id: tgid,
				tourId: Number(tourId),
				defaultSelection: false,
			}),
		);

		dispatch(
			setBookingVariantId({
				id: tgid,
				variantId: Number(variantId),
				defaultSelection: false,
			}),
		);

		trackEvent({
			eventName: 'Variant Card Clicked',
			'Are Inclusions Expanded': isMoreDetailsExpanded,
			'Lead Time Days': dayjs(selectedDate).diff(dayjs(), 'day'),
			'Variant ID': variantId,
			'Tour ID': tourId,
			Ranking: cardIndex + 1,
		});
	}, [
		tour,
		dispatch,
		tgid,
		tourId,
		variantId,
		listingPrice,
		clearBookingSelection,
		selectedDate,
		isMoreDetailsExpanded,
		cardIndex,
	]);

	return (
		<CardHeader onClick={onCardSelection} $isSelected={isSelected}>
			<AnimatedCard
				primaryContent={getVariantDetails()}
				secondaryContent={getSelectionDetails()}
				disableClick={tour?.closestAvailable || !listingPrice}
				ref={cardRef}
			/>
		</CardHeader>
	);
};

export default SelectionSection;
