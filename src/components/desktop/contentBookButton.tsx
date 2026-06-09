import React, { useEffect, useState } from 'react';
import { withRouter } from 'next/router';
import { noop } from 'lodash-es';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';

import { buildExpClickTrackingProps } from 'Components/common/contentBookButton/helper';
import { useCtaExperiment } from 'Components/common/contentBookButton/useCtaExperiment';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import {
	isExternalSeatmapProduct,
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	checkIfMultiVariantComboProduct,
	getAvailableVariants,
	hasComboVariants,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import { isSomeCalendarDateScarce } from 'Utils/scarcityBoosters/common';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
	isBot as selectIsBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	DEVICE_TYPE,
} from 'Constants/constants';

const BookNowButtonContainer = styled.div`
	margin-top: 1rem;
	width: 100%;
`;

type ContentBookButtonProps = {
	isBot?: boolean;
	id?: string | number;
	product?: any;
	booking?: any;
	inventoryData?: any;
	openDateCalendar: (...args: any[]) => any;
	scrollToVariantSection?: (...args: any[]) => any;
	lang?: any;
	isButtonLoading?: boolean;
	setIsButtonLoading: (state: boolean) => void;
};

const ContentBookButton = ({
	product,
	booking,
	openDateCalendar,
	lang,
	scrollToVariantSection,
	inventoryData,
	isButtonLoading,
	setIsButtonLoading,
	isBot = false,
}: ContentBookButtonProps) => {
	const intl = useIntlAdapter();
	const [isButtonWaitingForInventory, setIsButtonWaitingForInventory] =
		useState(!!inventoryData);

	useEffect(() => {
		const reloadPersistedPage = (event: PageTransitionEvent) => {
			if (event.persisted) {
				setIsButtonLoading(false);
			}
		};
		window.addEventListener('pageshow', reloadPersistedPage);
		return () => {
			window.removeEventListener('pageshow', reloadPersistedPage);
		};
	}, [setIsButtonLoading]);

	useEffect(() => {
		if (isButtonWaitingForInventory && inventoryData) {
			setIsButtonLoading(false);
			setIsButtonWaitingForInventory(false);
		}
	}, [isButtonWaitingForInventory, inventoryData]);

	const { id, listingPrice } = product;
	const { sortedInventoryDates } = inventoryData ?? {};

	let isProductAvailable = Boolean(listingPrice);
	if (sortedInventoryDates) {
		isProductAvailable =
			Boolean(listingPrice) && Boolean(sortedInventoryDates?.length);
	}

	const isMultiVariantComboProduct = checkIfMultiVariantComboProduct(product);
	const isOpenDated = isTourGroupOpenDated(product);
	const hasComboVariantsForCta = hasComboVariants(product);
	const selectedVariantId = booking?.selectedVariantId;

	const {
		normalizedLang,
		isCtaExperimentPending,
		isExperimentCopy,
		primaryLabel,
		ctaCopyBucket,
	} = useCtaExperiment({
		lang,
		isBot,
		isOpenDated,
		hasComboVariants: hasComboVariantsForCta,
		isProductAvailable,
		isMultiVariantCombo: isMultiVariantComboProduct,
		selectedVariantId,
	});

	if (!booking || !product) return null;

	const { selectedDate } = booking;

	const isPrivateAirportTransferFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	const getCtaCopyClickTrackingProps = () =>
		buildExpClickTrackingProps({
			normalizedLang,
			ctaCopyBucket,
			isExperimentCopy,
			primaryLabel,
		});

	const onClick = () => {
		let flowType;
		if (
			!(isMultiVariantComboProduct && !selectedVariantId) &&
			!inventoryData
		) {
			setIsButtonLoading(true);
			setIsButtonWaitingForInventory(true);
			return;
		}
		if (isOpenDated) {
			flowType = hasMultipleAvailableVariants(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		if (!isMultiVariantComboProduct)
			trackEvent({
				eventName: 'Check Availability Clicked',
				'Experience Date': selectedDate,
				isScarce: isSomeCalendarDateScarce(
					inventoryData?.inventoryMap ?? {},
				),
				...getExperiencePageEventCommonProperties(product),
				...(isOpenDated && { 'Flow Type': flowType }),
				...getCtaCopyClickTrackingProps(),
			});
		if (
			isMultiVariantComboProduct &&
			!selectedVariantId &&
			scrollToVariantSection
		) {
			scrollToVariantSection();
		} else {
			setIsButtonLoading(true);
			goToNextStage();
		}
	};

	const goToNextStage = () => {
		try {
			if (inventoryData) {
				const isRouteToBookingFlow =
					(selectedDate ||
						(isMultiVariantComboProduct && selectedVariantId) ||
						(!isMultiVariantComboProduct &&
							hasComboVariants(product)) ||
						isOpenDated ||
						isPrivateAirportTransferFlow) &&
					product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
					!isExternalSeatmapProduct(product) &&
					!(product?.flowType === BOOKING_FLOW_TYPE.RESERVATION);

				if (isRouteToBookingFlow) {
					const isSingleOpenDatedVariant =
						isTourGroupOpenDated(product) &&
						!hasMultipleAvailableVariants(product);

					const firstVariant = isSingleOpenDatedVariant
						? getAvailableVariants(product)?.[0]
						: null;

					const variantId = firstVariant?.id ?? selectedVariantId;
					const tourId = firstVariant?.tours?.[0]?.id;

					// Add scrollTo param so browser back returns to variant section
					if (isMultiVariantComboProduct) {
						const url = new URL(window.location.href);
						if (!url.searchParams.has('scrollTo')) {
							url.searchParams.set(
								'scrollTo',
								intl.t('PP_HEADING_VARIANT_SECTION'),
							);
							window.history.replaceState(
								null,
								'',
								url.toString(),
							);
						}
					}

					setIsButtonLoading(true);
					routeToBookingFlow(
						id,
						booking,
						{
							lang,
							variantId,
							tourId,
						},
						true,
						product,
						DEVICE_TYPE.DESKTOP,
					);
				} else {
					openDateCalendar();
					setIsButtonLoading(false);
				}
			}
		} catch (_err) {
			setIsButtonLoading(false);
		}
	};

	const isLoading = isButtonLoading || isButtonWaitingForInventory;
	const isDisabled =
		!isProductAvailable || isButtonLoading || isButtonWaitingForInventory;
	const buttonState =
		isCtaExperimentPending || isLoading
			? 'loading'
			: isDisabled
			? 'disabled'
			: 'default';

	return (
		<BookNowButtonContainer>
			<Button
				as='button'
				size='medium'
				btnType='primary'
				width='100%'
				variant='primary'
				primaryText={primaryLabel}
				data-qa-marker='tour-CTA-button'
				onClick={isProductAvailable ? onClick : noop}
				state={buttonState}
			/>
		</BookNowButtonContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id: routeId, lang: routeLang } = ownProps.router.query;
	const id = routeId || ownProps.id || ownProps.product?.id;
	const lang = routeLang || ownProps.lang;

	return {
		product: getProduct(state, id) || ownProps.product,
		booking: getBooking(state, id),
		inventoryData:
			getCalendarInventories(state, id) || ownProps.inventoryData,
		location: ownProps.router,
		lang,
		isBot: selectIsBot(state),
	};
};

const ConnectedContentBookButton = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<ContentBookButton {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default withRouter(
	ConnectedContentBookButton,
) as React.ComponentType<ContentBookButtonProps>;
