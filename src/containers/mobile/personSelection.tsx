import React, { useMemo } from 'react';
import { withRouter } from 'next/router';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import Text from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { notify } from 'Components/common/notify';
import NumberPicker from 'Components/common/numberPicker';
import { PaxLevelBooster } from 'Components/common/scarcityBoosters/PaxLevelBooster';
import BookingPriceBreakup from 'Components/mobile/priceSummary/bookingPriceBreakup';

import { LightningSvg } from 'Assets/svg/desktop/lightning';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getPaxLevelTicketsRemainingBooster,
	shouldTriggerScarcityBoosterExperiment,
} from 'Hooks/useScarcityBoosters';
import { trackEvent } from 'Utils/analytics';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getSelectedInventory,
	isBroadwayShow as isBroadwayShowfromBookingUtils,
} from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import { getBooking, setBookingPeople } from 'Utils/crossSell/stateSelectors';
import { formatPrice } from 'Utils/currencyUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getProfileText } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getMinMaxPaxForPaxType,
	getRemainingAvailabilityForPersonType,
	getRemainingForPersonTypeText,
	getSharedRemainingAvailability,
	getTour,
} from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getBreakup,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAllPaxTypes } from 'Reducers/paxStore';
import type { PaxTypes } from 'ReduxTypes/paxStore';

import type { TRIGGERED_BY } from 'Constants/analytics';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_TYPE,
	COOKIE,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const CorePersonSelection = styled.div`
	position: relative;
	width: 100%;
	box-sizing: border-box;
	display: grid;

	.person-profile {
		display: grid;
		grid-template-columns: 2fr auto 1fr;
		grid-column-gap: 6.25rem;
		width: calc(100% - 3rem);
		box-sizing: border-box;
		font-family: ${fonts.HALYARD.TEXT};

		.profile-description {
			.profile-type {
				width: 100%;
				margin: 0;
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
				color: ${colors.GREY['44']};
			}

			.profile-text {
				width: 100%;
				margin-top: 0.25rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				color: ${colors.GREY['66']};
			}

			.price-tag {
				display: flex;
				flex-direction: column;
				align-items: end;
				justify-content: center;

				.final-price {
					margin: 0;
					font-size: 0.75rem;
					font-weight: 500;
					color: ${colors.CHARCOAL};
					text-align: right;
				}

				.original-price {
					margin: 0;
					font-size: 0.75rem;
					font-weight: 500;
					opacity: 0.5;
					text-decoration: line-through;
					color: ${colors.CHARCOAL};
					text-align: right;
				}
			}
		}

		.core-number-picker {
			display: flex;
			align-items: center;
			margin-left: 7.5rem;

			.disabled {
				background: ${colors.GREY.F0};
				color: ${colors.GREY['88']};
				cursor: auto;
			}

			.value {
				font-family: ${fonts.HALYARD.TEXT};
				padding-top: 0;
			}
		}

		.profile-price {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			margin-right: 1.25rem;

			.list-price {
				margin: 0;
				color: #444;
				text-align: right;
				${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
			}
		}
	}

	.total-price-wrapper {
		display: flex;
		border-top: 1px solid #eee;
		width: 100%;
		justify-content: space-between;
		padding: 0.625rem 0;
		margin-top: 1.25rem;

		.split-left {
			span {
				font-size: 1rem;
				color: ${colors.CHARCOAL};
				font-weight: 900;
			}
		}

		.split-right {
			span {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1rem;
				font-weight: 500;
				color: ${colors.CHARCOAL};
			}
		}
	}

	.tap-for-more {
		display: block;
		width: 100%;
		text-align: left;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${colors.PURPS};
		font-size: 0.875rem;
		margin-bottom: 0;

		.tap-types {
			text-transform: capitalize;
		}
	}

	.overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1999;
		visibility: visible;

		.overlay-cover {
			position: absolute;
			width: 100%;
			height: 100vh;
			background-color: rgba(0, 0, 0, 0.7);
		}

		.selection-container {
			position: absolute;
			box-sizing: border-box;
			padding: 1.25rem;
			bottom: 0;
			width: 100%;
			background-color: ${colors.WHITE};
			display: flex;
			flex-direction: column;

			.title {
				width: 100%;
				font-size: 1rem;
				color: ${colors.CHARCOAL};
				font-weight: 900;
				margin: 0;
				text-transform: capitalize;
				padding-bottom: 0.625rem;
				margin-bottom: 0.3125rem;
				border-bottom: solid 0.5px ${colors.GREY[88]};
			}

			.person-profile {
				height: 4.375rem;
				position: relative;
				align-items: flex-start;
				margin: 0;
				padding: 0.9375rem 0;

				.profile-description {
					width: auto;
					flex: 1;
					flex-wrap: nowrap;

					.profile-type,
					.profile-text {
						width: initial;
						display: inline-block;
					}

					.profile-text {
						margin-top: 0.1875rem;
						margin-left: 0.625rem;

						&:before {
							content: '(';
						}

						&:after {
							content: ')';
						}
					}

					.price-tag {
						display: flex;
						position: absolute;
						left: 0;
						bottom: 0.5625rem;
						width: initial;
						font-size: 0.75rem;
						font-weight: 400;

						&:after {
							content: '';
						}

						.final-price {
							margin: 0;
							font-size: 0.75rem;
							font-weight: 400;
							color: ${colors.CHARCOAL};
						}

						.original-price {
							display: none;
							margin: 0 0.3125rem;
							font-size: 0.75rem;
							font-weight: 400;
							opacity: 0.5;
							text-decoration: line-through;
							color: ${colors.CHARCOAL};
						}
					}
				}

				.profile-price {
					display: flex;
					flex-direction: column;
					position: absolute;
					left: 0;
					bottom: 0.5625rem;
					width: 6.25rem;
					font-size: 0.75rem;
					font-weight: 400;

					&:after {
						content: '';
					}

					.list-price {
						margin: 0;
						font-family: ${fonts.HALYARD.DISPLAY};
						font-size: 0.75rem;
						font-weight: 400;
						color: ${colors.CHARCOAL};
						text-align: right;
					}
				}
			}

			.core-button {
				width: 7.875rem;
				margin-top: 0.625rem;
				align-self: flex-end;
			}
		}
	}

	.overlay-close {
		visibility: hidden;
	}

	@media (max-width: 768px) {
		.person-profile {
			grid-column-gap: 1rem;
			align-items: center;
			padding-bottom: 1.25rem;
			border-bottom: 1px dashed ${colors.GREY_DS.G6};

			.profile-description {
				.profile-type {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
				}

				.profile-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
					color: ${colors.GREY_DS.G3};
				}
			}

			.core-number-picker {
				display: flex;
				align-items: center;
				margin-left: 0;

				.action-handle {
					height: 2rem;
					width: 2rem;
				}

				.disabled {
					background: ${colors.GREY.F0};
					color: ${colors.GREY['88']};
					cursor: auto;
				}

				.value {
					${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)};
					color: ${colors.GREY_DS.G2};
					padding-top: 0;
				}
			}

			.profile-price {
				margin-right: 0;
				display: flex;
				flex-direction: column;
				width: min-content;
				margin-left: auto;
				align-items: flex-end;
				gap: 0.125rem;
				.list-price {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
					color: ${colors.GREY_DS.G2};
				}
				.retail-price {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
					color: ${colors.GREY_DS.G3};
					text-decoration: line-through;
				}
			}
		}
	}
`;

export const TourPersonSelectionWrapper = styled.div`
	width: 100%;
	align-items: center;
	box-sizing: border-box;
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	padding-bottom: 2.5rem;
	position: relative;

	.price-label,
	.price-value {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const RemainingPaxCount = styled.div`
	display: flex;
	justify-content: start;
	align-items: center;
	margin-top: 0.75rem;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	color: ${colors.GREY_DS.G2};
	grid-column: span 2;
	svg {
		height: 0.75rem;
		width: 0.75rem;
		margin-right: 0.25rem;
	}
`;

interface IPersonSelectionElementsProp {
	id?: string;
	product?: any;
	pricing?: any;
	breakup?: any;
	booking?: any;
	inventory?: any;
	selectionMap?: any;
	onPeopleChange?: (...args: any[]) => any;
	finalProfilePersons?: any;
	currency?: any;
	groupSize?: number;
	cookies?: any;
	livePricingSupported?: string;
	breakupByPaxType: { [k: string]: any };
	isCombo?: boolean;
	selectedVariantId?: number;
	isLivePricingEnabled?: boolean;
	paxAvailability: PaxAvailability[];
	tour: Record<string, any>;
	isCrossSell?: boolean;
	hideDiscountEntities?: boolean;
	paxValidation?: any;
	trackOnPeopleChange?: (count?: any, type?: any) => void;
	selectedDate?: string;
	paxTypes?: PaxTypes;
	intl: TIntlAdapter;
}

class PersonSelectionElements extends React.Component<IPersonSelectionElementsProp> {
	onPickerChange = (
		type: any,
		value: any,
		triggeredBy?: keyof typeof TRIGGERED_BY,
	) => {
		const {
			id,
			onPeopleChange,
			selectionMap,
			pricing,
			groupSize,
			trackOnPeopleChange,
		} = this.props;
		const updatedSelectionMap = {
			...selectionMap,
			[type.toUpperCase()]: value,
		};
		this.sendAnalyticsEvent({
			selectionMap: updatedSelectionMap,
			personType: type,
			triggeredBy,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap: updatedSelectionMap, groupSize },
		});

		const paxCount = updatedSelectionMap?.[type] ?? null;
		trackOnPeopleChange?.(paxCount, type);
	};

	calcTotal = () => {
		const { finalProfilePersons, selectionMap } = this.props;
		return finalProfilePersons.reduce((sum: any, profile: any) => {
			const { type, listingPrice: price } = profile;
			return sum + selectionMap?.[type] * price;
		}, 0.0);
	};

	sendAnalyticsEvent = ({ selectionMap, personType, triggeredBy }: any) => {
		const { id, booking, pricing, product } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking ?? {};
		const isMultiVariant = hasMultipleAvailableVariants(product);
		const tourFlowType = isMultiVariant
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
		trackEvent({
			eventName: 'Pax Selected',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Pax Type': personType,
			'Pax Count': selectionMap[personType],
			'Flow Type': hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: tourFlowType,
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
		});
	};
	greaterThanMaxSelectionAttempted = ({
		value,
		personType,
		maxPax,
	}: {
		value: number;
		personType: string;
		maxPax: number;
	}) => {
		const {
			paxAvailability,
			selectionMap,
			paxValidation,
			tour,
			paxTypes,
			intl,
		} = this.props;

		const { maxPax: tourMaxPax } = tour;

		const availableTickets = getRemainingAvailabilityForPersonType({
			paxAvailability,
			personType: personType!,
		});

		const remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: personType!,
			intl,
		});

		const selectedPax = 0;
		const totalPaxSum = Object.values(selectionMap).reduce(
			(accumulator: number, currentValue: any) =>
				accumulator + currentValue,
			selectedPax,
		);

		if (maxPax && availableTickets > maxPax) {
			if (totalPaxSum === maxPax && maxPax === tourMaxPax) {
				const errorMessage = intl.formatMessage(
					'COMMON_PAX_AVAILABILITY',
					maxPax,
				);
				notify.show({
					text: errorMessage,
					type: 'error',
					timeout: 2000,
				});
			} else {
				if (maxPax === paxValidation[personType].maxPax) {
					const errorMessage = intl.formatMessage(
						'PAX_AVAILABILITY',
						maxPax,
						paxTypes?.[personType]?.displayName ??
							paxValidation[personType]?.displayName,
					);
					notify.show({
						text: errorMessage,
						type: 'error',
						timeout: 2000,
					});
				} else {
					const errorMessage = intl.formatMessage(
						'COMMON_PAX_AVAILABILITY',
						totalPaxSum,
					);
					notify.show({
						text: errorMessage,
						type: 'error',
						timeout: 2000,
					});
				}
			}

			return;
		}

		if (paxAvailability.length <= 1) {
			const remaining = getSharedRemainingAvailability(paxAvailability);
			const total = Object.values(
				selectionMap as Record<string, number>,
			).reduce((accSum, selectionValue) => selectionValue + accSum, 0);
			if (total >= remaining) {
				notify.show({
					// @ts-ignore-next-line. To be fixed by the code owner
					text: remainingText,
					type: 'error',
					timeout: 2000,
				});
			}
		} else if (value >= availableTickets) {
			notify.show({
				// @ts-ignore-next-line. To be fixed by the code owner
				text: remainingText,
				type: 'error',
				timeout: 2000,
			});
		}
	};

	// @ts-expect-error TS(7006): Parameter 'profile' implicitly has an 'any' type.
	renderProfile = (profile, i, data, isOverlay = false) => {
		const {
			currency,
			selectionMap,
			id,
			paxValidation,
			paxAvailability,
			tour,
			breakupByPaxType,
			isLivePricingEnabled,
			hideDiscountEntities = false,
			inventory,
			isCrossSell = false,
			pricing,
			selectedDate,
			paxTypes,
			intl,
		} = this.props;

		// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
		const bookingId = parseInt(id ?? 0, 0);
		const isBroadwayShow = isBroadwayShowfromBookingUtils(bookingId);
		const {
			type,
			retailPrice: inventoryRetailPrice,
			listingPrice: inventoryListingPrice,
		} = profile;
		const breakupPaxObject = breakupByPaxType?.[type];
		const {
			retailPrice: breakupRetailPrice,
			listingPrice: breakupListingPrice,
		} = breakupPaxObject ?? {};
		const isPriceFromBreakup = isLivePricingEnabled && breakupPaxObject;

		const retailPrice = isPriceFromBreakup
			? breakupRetailPrice
			: inventoryRetailPrice;

		const listingPrice = isPriceFromBreakup
			? breakupListingPrice
			: inventoryListingPrice;

		const { displayName, ageFrom, ageTo, description } =
			paxValidation?.[type] || {};

		const { minPax, maxPax } = getMinMaxPaxForPaxType({
			paxAvailability,
			paxValidation,
			paxType: type,
			selectionMap,
			tour,
		});

		let selectionCount = selectionMap?.[type] ?? minPax;

		if (selectionCount === 1 && isBroadwayShow) {
			selectionCount = 2;
			this.onPickerChange(type, 2);
		} else if (selectionCount % 2 === 1 && isBroadwayShow) {
			selectionCount -= 1;
			this.onPickerChange(type, selectionCount);
		}

		const showRetailPrice = isPriceFromBreakup
			? retailPrice
			: retailPrice * (isOverlay ? 1 : Math.max(selectionCount, 1));

		const showListingPrice = isPriceFromBreakup
			? listingPrice
			: listingPrice * (isOverlay ? 1 : Math.max(selectionCount, 1));

		const profileText = description || getProfileText(ageFrom, ageTo, intl);

		const remainingText = getRemainingForPersonTypeText({
			paxAvailability,
			personType: type!,
			intl,
		});

		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({
				pricing,
				selectedDate,
				accountForIndividualPaxInventory: true,
			});

		const {
			remaining,
			shouldShowTicketsRemainingBooster,
			hasSharedInventory,
		} = getPaxLevelTicketsRemainingBooster({
			inventory,
			personType: type!,
		});

		return (
			<div key={type} className='person-profile'>
				<div className='profile-description'>
					<LP className='profile-type'>
						{paxTypes?.[type]?.displayName || displayName}
					</LP>
					<p className='profile-text'>{profileText}</p>
				</div>
				<NumberPicker
					value={selectionCount}
					minValue={minPax}
					maxValue={maxPax}
					onChange={(value, _, { triggeredBy }) => {
						this.onPickerChange(type, value, triggeredBy);
					}}
					step={isBroadwayShow ? 2 : 1}
					greaterThanMaxSelectionAttempted={value =>
						this.greaterThanMaxSelectionAttempted({
							value,
							personType: type,
							maxPax,
						})
					}
				/>
				<div className='profile-price'>
					<div className='list-price'>
						<Text
							typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
							className='block'
							data-qa-marker='list-price'
							color={colors.GREY_DS.G2}
						>
							{formatPrice(
								isCrossSell
									? getDiscountedPrice(showListingPrice)
									: showListingPrice,
								currency,
							)}{' '}
							{isOverlay ? intl.t('EACH') : ''}
						</Text>
					</div>
					<Conditional
						if={
							(showListingPrice < showRetailPrice &&
								!hideDiscountEntities) ||
							isCrossSell
						}
					>
						<div className='retail-price'>
							<Text
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
								className='block'
								color={colors.GREY_DS.G3}
							>
								{formatPrice(showRetailPrice, currency)}{' '}
								{isOverlay ? intl.t('EACH') : ''}
							</Text>
						</div>
					</Conditional>
				</div>
				<Conditional
					if={
						remainingText &&
						remainingText !==
							intl.getMessage<string>('CVRB.SELL_OUT_SOON') &&
						paxAvailability.length > 1 &&
						!usingScarcityBoosters
					}
				>
					<RemainingPaxCount>
						<LightningSvg />
						<Text
							className='block'
							color={colors.GREY_DS.G2}
							typeSetLabel={TYPE_LABELS.MISC_TAG_REGULAR}
						>
							{remainingText}
						</Text>
					</RemainingPaxCount>
				</Conditional>
				<Conditional
					if={
						usingScarcityBoosters &&
						shouldShowTicketsRemainingBooster &&
						!hasSharedInventory
					}
				>
					<PaxLevelBooster
						ticketCount={remaining}
						sharedInventory={false}
					/>
				</Conditional>
			</div>
		);
	};

	render() {
		const {
			finalProfilePersons,
			breakup,
			isCombo,
			pricing,
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			host,
			booking,
			isCrossSell,
		} = this.props;
		return (
			<TourPersonSelectionWrapper className='mobile-person-selection'>
				<CorePersonSelection>
					{finalProfilePersons.map(this.renderProfile)}
				</CorePersonSelection>
				<Conditional if={Boolean(breakup) && !isCrossSell}>
					<div
						className={css({ width: '100%' })}
						data-qa-marker='person-selection-breakup'
					>
						<BookingPriceBreakup
							breakup={breakup}
							pricing={pricing}
							isStickyVariant={true}
							host={host}
							isCombo={isCombo}
							booking={booking}
							showInventoryDiscount={false}
						/>
					</div>
				</Conditional>
			</TourPersonSelectionWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps?.id ?? ownProps.router.query?.id;
	const { isCrossSell } = ownProps ?? {};
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const zState = ownProps?.zState ?? {};
	const currentCityCode = getZCurrentCityCode(zState as any);
	const product = getProduct(state, String(id));
	const booking = getBooking(state, String(id), Boolean(isCrossSell));
	const pricing = getPricing(state, String(id));
	const selectedDate = getSelectedDate(state, String(id));
	const breakup = getBreakup(state);
	const inventory = getSelectedInventory(pricing, booking);
	const selectionMap = booking?.selectionMap ?? {};
	const groupSize = booking?.groupSize ?? 0;
	const priceProfile = getPriceProfile(pricing, booking);
	const finalProfilePersons = priceProfile?.persons;
	const { paxValidation, paxAvailability, tourId } = inventory ?? {};
	const tour = getTour(pricing, tourId);
	const { livePricingSupported } = product;
	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.CHECKOUT,
		livePricingSupported,
	);
	let breakupByPaxType = {};
	if (isLivePricingEnabled && breakup) {
		breakupByPaxType = getBookingPriceBreakupByPaxType(breakup, tour.id);
	}
	const selectedVariantId = getSelectedVariantId(state, id);
	const paxTypes = getAllPaxTypes(state);

	return {
		id,
		location,
		currentCity: getZCurrentCity(zState as any),
		currentCityCode,
		product,
		inventory,
		breakup,
		pricing: state?.pricingStore?.byProductId?.[String(id)],
		booking: getBooking(state, String(id)),
		selectionMap,
		finalProfilePersons,
		paxValidation,
		paxAvailability,
		groupSize,
		currency: product?.currency,
		tour,
		host: getHost(state),
		breakupByPaxType,
		isLivePricingEnabled,
		selectedVariantId,
		selectedDate,
		paxTypes,
	};
};

const PersonSelectionWithIntl = (
	props: Omit<IPersonSelectionElementsProp, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <PersonSelectionElements {...props} intl={intl} />;
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onPeopleChange({
		id,
		pricing,
		people,
	}: {
		id: string;
		pricing: any;
		people: any;
	}) {
		const { isCrossSell } = ownProps ?? {};
		dispatch(setBookingPeople({ id, pricing, people }, isCrossSell));
	},
});

const selectPersonSelectionZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedPersonSelection = (ownProps: any) => {
	const zState = useZStore(selectPersonSelectionZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch, ownProps),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<PersonSelectionWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const PersonSelection = withCookies(withRouter(ConnectedPersonSelection));

export default PersonSelection;
