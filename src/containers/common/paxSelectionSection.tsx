import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import GroupSelection from 'Components/common/groupSelection';
import PersonSelection from 'Components/desktop/personSelection';

import { trackEvent } from 'Utils/analytics';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getTour } from 'Utils/pricingUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { setBookingPeople } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PROFILE_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectionContainer = styled.div`
	max-width: 76.3rem;
`;

const Section = styled.div`
	margin-top: 1rem;
`;

const TitleText = styled.div`
	display: grid;
	row-gap: 0.4rem;
	margin-bottom: 2.8rem;
	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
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

const PaxSelectionElement = () => {
	const { query } = useRouter();
	const eventsTrackerRef = useRef({});
	const containerRef = useRef();
	const { id } = query;

	const {
		booking,
		isCombo,
		personSelectionProps,
		profileType,
		groupSelectionProps,
		pricing,
		tour,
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

		return {
			booking,
			isCombo,
			pricing,
			personSelectionProps,
			profileType,
			groupSelectionProps,
			tour,
		};
	});
	const dispatch = useDispatch();

	const onPeopleChange = ({ id, pricing, people }: any) => {
		dispatch(setBookingPeople({ id, pricing, people }));
	};

	const {
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
		selectionMap,
	} = booking;

	useEffect(() => {
		const isPaxSelectionReady =
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			selectedVariantId &&
			Object.keys(selectionMap ?? {}).length;
		// @ts-expect-error TS(2339): Property 'paxBannerEventTracked' does not exist on... Remove this comment to see the full error message
		const { paxBannerEventTracked } = eventsTrackerRef.current;
		if (tour?.minPax > 1 && !paxBannerEventTracked && isPaxSelectionReady) {
			(eventsTrackerRef.current as any).paxBannerEventTracked = true;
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
	]);

	useEffect(() => {
		// @ts-expect-error TS(2339): Property 'componentLoadedTracked' does not exist o... Remove this comment to see the full error message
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
	}, [selectedTime]);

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

	const scrollToCenter = () => {
		const { tours, inventoryMapByTourDate } = pricing;
		const isSingleTour = tours.length === 1;
		const isSingleTime =
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate].length ===
			1;
		const containerEl = containerRef.current;
		if (!containerEl || (isSingleTour && isSingleTime)) return;
		const containerRect = (containerEl as any).getBoundingClientRect();
		const offset = 0;
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height + offset;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;
		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	};

	if (isCombo) return null;

	if (
		!selectedDate ||
		!selectedTime ||
		!selectedTourId ||
		!selectedVariantId ||
		!Object.keys(selectionMap ?? {}).length
	)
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
			<GroupSelection
				{...groupSelectionProps}
				onGroupSizeChange={onGroupSelectionChange}
			/>
		);
	}

	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<PaxSelectionContainer ref={containerRef}>
			<TitleText>
				<span className='select-text'>
					{strings.CP_SELECT_NUMBER_OF_TIX}
				</span>

				<Conditional if={tour?.minPax > 1}>
					<span className='select-description'>
						{strings.formatString(
							strings.MIN_PAX_MESSAGE,
							tour?.minPax ?? '',
						)}
					</span>
				</Conditional>
			</TitleText>
			{paxSelector}
		</PaxSelectionContainer>
	);
};

const PaxSelectionSection = PaxSelectionElement;

export default PaxSelectionSection;
