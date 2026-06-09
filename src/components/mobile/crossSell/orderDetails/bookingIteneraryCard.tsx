import React, { useEffect, useMemo, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { CROSS_SELL_EVENT_PROPERTIES } from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';
import { useUpsertCart } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useUpsertCart';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import {
	ClickableArea,
	ItineraryDetails,
	Layout,
	PricePayable,
	Section,
} from 'Components/mobile/compactBookingItineraryCard/components/itineraryDetails';
import { ImageRowLayout } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/components/tourNameWithCover';
import { CoversionLayout } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/totalPayable';
import { DeleteConfirmationState } from 'Components/mobile/crossSell/orderDetails/deleteStateCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getBookingPriceBreakup, getCurrency } from 'Utils/breakupUtils';
import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getBreakup, getSelectedTourId } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { removeBookingStore } from 'Actions/booking';

import colors from 'Static/typography/colors';

const CardWrapper = styled.div<{
	$showDeleteCard: boolean;
	$collapse: boolean;
	$addTopMargin: boolean;
	$isChildExperience: boolean;
}>`
	@keyframes collapse {
		from {
			max-height: 500px;
			margin-top: 1.5rem;
		}
		to {
			max-height: 0;
			margin-top: 0;
			display: none;
		}
	}
	z-index: 10;
	${({ $collapse }) =>
		$collapse && `animation: collapse 300ms ease-in-out forwards;`}
	${({ $addTopMargin }) => $addTopMargin && `margin-top: 1rem;`}
	display: flex;
	overflow: hidden;
	position: relative;
	flex-shrink: 0;
	border-radius: 0.75rem;
	border: ${({ $isChildExperience }) =>
		!$isChildExperience ? `1px solid ${colors.GREY_DS.G6}` : 'none'};
	height: fit-content;
	${Layout} {
		min-height: 180px;
	}
	${PricePayable} {
		padding-top: 0.75rem;
		margin-top: auto;
	}
	${CoversionLayout} {
		border-radius: 0.75rem;
	}
	${({ $showDeleteCard }) =>
		!$showDeleteCard &&
		`&[tabindex]:active:focus {
			transform: scale(0.98);
		}`}
	.sliding-div {
		width: 100%;
		${({ $showDeleteCard }) =>
			$showDeleteCard && `transform: translateX(-100%);`}
		transition: transform 300ms ease-in-out;
		${ClickableArea} {
			&:active {
				transform: none;
			}
			${Section} {
				padding-bottom: 0.75rem;
				${ImageRowLayout} {
					margin-bottom: 6px;
					column-gap: 8px;
					flex: 1;
				}
			}
			.price-chevron {
				transform: rotate(270deg) !important;
			}
		}
	}
`;

export const BookingItineraryCard = ({
	idx,
	isAddOnProduct,
	isSwipeSheetOpen,
	onClick,
	onCloseSwipeSheet,
	showDeleteIcon,
	showDiscountRemovalWarning,
	showTimeSection,
	tgid,
}: {
	idx: number;
	isAddOnProduct?: boolean;
	isSwipeSheetOpen: boolean;
	onClick: () => void;
	onCloseSwipeSheet: (position: string) => void;
	showDeleteIcon: boolean;
	showDiscountRemovalWarning: boolean;
	showTimeSection: boolean;
	tgid: string;
}) => {
	const intl = useIntlAdapter();
	const { updateCartItems } = useUpsertCart();
	const { getBookingCardInfo } = useBookingCardCheckoutContext({ id: tgid });
	const { imageUrl, name } = getBookingCardInfo();
	const { selectedTourId, breakup, currency } = useAppSelector(state => {
		const breakup = getBreakup(state);
		return {
			breakup,
			selectedTourId: getSelectedTourId(state, tgid),
			currency: getCurrency(breakup),
		};
	});
	const {
		finalPriceAsString,
		discountedPriceAsString,
		discountAmountAsString,
	} = useMemo(() => {
		const pricePayable = getBookingPriceBreakup(breakup, selectedTourId);
		if (!pricePayable)
			return {
				finalPriceAsString: null,
				discountedPriceAsString: null,
				discountAmountAsString: null,
			};
		return {
			finalPriceAsString: formatPrice(pricePayable.finalPrice, currency),
			discountedPriceAsString: formatPrice(
				getDiscountedPrice(pricePayable.finalPrice),
				currency,
			),
			discountAmountAsString: formatPrice(
				pricePayable.finalPrice -
					getDiscountedPrice(pricePayable.finalPrice),
				currency,
			),
		};
	}, [selectedTourId, currency, breakup]);

	const [isDeleteState, toggleDeleteState] = useState(false);
	const [isCollapsing, toggleCollapsing] = useState(false);

	const dispatch = useAppDispatch();
	const {
		trackOrderDetailsCTAClicked,
		trackKeepExperienceCTAClicked,
		trackConfirmDeletionCTAClicked,
	} = useCrossSellAnalytics();

	const commonAnalyticsProperties = useMemo(
		() => ({
			[CROSS_SELL_EVENT_PROPERTIES.TGID]: tgid,
			[CROSS_SELL_EVENT_PROPERTIES.PRICE]: finalPriceAsString ?? '',
		}),
		[finalPriceAsString, tgid],
	);

	const onDeleteButtonClick = () => {
		toggleDeleteState(true);
		trackOrderDetailsCTAClicked('Delete', commonAnalyticsProperties);
	};

	const onKeepClick = () => {
		toggleDeleteState(false);
		trackKeepExperienceCTAClicked(commonAnalyticsProperties);
	};

	const onCartDeleteSuccess = () => {
		dispatch(removeBookingStore({ id: tgid }));
	};

	const removeProduct = () => {
		const notificationMessage = isAddOnProduct
			? intl.t('RECOMMENDATIONS_PAGE.ADD_ON_PRODUCT_REMOVED')
			: intl.t('RECOMMENDATIONS_PAGE.EXPERIENCE_REMOVED');

		notify.show({
			text: notificationMessage,
			type: 'warning',
			timeout: 5000,
		});

		updateCartItems({
			action: 'delete',
			tgid,
			onSuccess: onCartDeleteSuccess,
		});

		trackConfirmDeletionCTAClicked(commonAnalyticsProperties);
	};

	const onRemoveClick = () => {
		if (showDiscountRemovalWarning) {
			setTimeout(
				() => onCloseSwipeSheet('Remove last Recommended product'),
				100,
			);
			removeProduct();
		} else {
			toggleCollapsing(true);
			setTimeout(removeProduct, 300);
		}
	};

	const getRemoveSubContent = () => {
		if (isAddOnProduct) {
			return intl.t('RECOMMENDATIONS_PAGE.NO_LONGER_A_PART');
		}

		return intl.formatMessage(
			'RECOMMENDATIONS_PAGE.DISCOUNT_REMOVAL_WARNING',
			cartDiscount,
		);
	};

	const cartDiscount = 10;
	const removeTitle = isAddOnProduct
		? intl.t('RECOMMENDATIONS_PAGE.REMOVE_ADD_ON')
		: intl.t('RECOMMENDATIONS_PAGE.REMOVE_EXPERIENCE');
	const removeSubContent = getRemoveSubContent();

	useEffect(() => {
		if (isSwipeSheetOpen || !toggleDeleteState) return;
		toggleDeleteState(false);
	}, [isSwipeSheetOpen]);

	return (
		<>
			<CardWrapper
				$showDeleteCard={isDeleteState}
				$collapse={isCollapsing}
				$addTopMargin={idx !== 0}
				tabIndex={-1}
				$isChildExperience={idx > 0 && !isAddOnProduct}
			>
				<div className='sliding-div'>
					<ItineraryDetails
						allowTitleOverflowTillLine={2}
						id={tgid}
						imageUrl={imageUrl}
						isCombo={false}
						isSwipeSheetOpen={false}
						onDeleteClick={onDeleteButtonClick}
						openDetailsSwipeSheet={onClick}
						priceAsString={finalPriceAsString}
						discountedPriceAsString={
							discountedPriceAsString as string
						}
						discountAmountAsString={
							discountAmountAsString as string
						}
						showDeleteIcon={showDeleteIcon}
						showDiscountStrip={false}
						showPriceLabel
						showTimeSection={showTimeSection}
						tourName={name}
						isChildExperience={idx > 0}
					/>
					<Conditional if={showDeleteIcon}>
						<DeleteConfirmationState
							isChildExperience={idx > 0 && !isAddOnProduct}
							imgUrl={imageUrl}
							onKeepClick={onKeepClick}
							onRemoveClick={onRemoveClick}
							removeTitle={removeTitle}
							removeSubContent={removeSubContent}
						/>
					</Conditional>
				</div>
			</CardWrapper>
		</>
	);
};
