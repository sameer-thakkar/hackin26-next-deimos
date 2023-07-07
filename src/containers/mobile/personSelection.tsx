import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel, TextBlock as Text } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import NumberPicker from 'Components/common/numberPicker';
import BookingPriceBreakup from 'Components/mobile/priceSummary/bookingPriceBreakup';

import { trackEvent } from 'Utils/analytics';
import { hasSeatingChart, isSingleTourProduct } from 'Utils/bookingFlowUtils';
import {
	getPriceProfile,
	getSelectedInventory,
	isBroadwayShow as isBroadwayShowfromBookingUtils,
} from 'Utils/bookingUtils';
import { getBookingPriceBreakupByPaxType } from 'Utils/breakupUtils';
import { formatPrice, getProfileText } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getMinMaxPaxForPaxType, getTour } from 'Utils/pricingUtils';
import {
	getBooking,
	getBreakup,
	getHost,
	getPricing,
	getProduct,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingPeople } from 'Actions/booking';

import {
	BOOKING_FLOW_TYPE,
	PAGE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
		grid-template-columns: 1fr auto 1fr;
		grid-column-gap: 10em;
		width: calc(100% - 4.8rem);
		box-sizing: border-box;
		font-family: ${fonts.HALYARD.TEXT};
		grid-template-areas:
			'profile picker price'
			'description description description';

		.profile-description {
			grid-area: profile;

			.profile-type {
				width: 100%;
				margin: 0;
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
				color: ${colors.GREY['44']};
			}

			.profile-text {
				width: 100%;
				margin-top: 0.4rem;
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
					font-size: 1.2em;
					font-weight: 500;
					color: ${colors.CHARCOAL};
					text-align: right;
				}

				.original-price {
					margin: 0;
					font-size: 1.2em;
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
			margin-left: 12rem;
			grid-area: picker;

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
			margin-right: 2rem;
			grid-area: price;

			.list-price {
				margin: 0;
				color: #444;
				text-align: right;
				${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
			}
		}

		.profile-description-field {
			margin-top: 0.8rem;
			grid-area: description;

			.profile-description-field-text {
				color: ${colors.GREY_DS.G3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}
		}
	}

	.total-price-wrapper {
		display: flex;
		border-top: 1px solid #eee;
		width: 100%;
		justify-content: space-between;
		padding: 1em 0;
		margin-top: 2em;

		.split-left {
			span {
				font-size: 1.6em;
				color: ${colors.CHARCOAL};
				font-weight: 900;
			}
		}

		.split-right {
			span {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.6em;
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
		font-size: 1.4em;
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
			padding: 2em;
			bottom: 0;
			width: 100%;
			background-color: ${colors.WHITE};
			display: flex;
			flex-direction: column;

			.title {
				width: 100%;
				font-size: 1.6em;
				color: ${colors.CHARCOAL};
				font-weight: 900;
				margin: 0;
				text-transform: capitalize;
				padding-bottom: 1em;
				margin-bottom: 0.5em;
				border-bottom: solid 0.5px ${colors.GREY[88]};
			}

			.person-profile {
				height: 7em;
				position: relative;
				align-items: flex-start;
				margin: 0;
				padding: 1.5em 0;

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
						margin-top: 0.3em;
						margin-left: 1em;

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
						bottom: 0.9em;
						width: initial;
						font-size: 1.2rem;
						font-weight: 400;

						&:after {
							content: '';
						}

						.final-price {
							margin: 0;
							font-size: 1.2em;
							font-weight: 400;
							color: ${colors.CHARCOAL};
						}

						.original-price {
							display: none;
							margin: 0 0.5em;
							font-size: 1.2em;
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
					bottom: 0.9em;
					width: 10em;
					font-size: 1.2rem;
					font-weight: 400;

					&:after {
						content: '';
					}

					.list-price {
						margin: 0;
						font-family: ${fonts.HALYARD.DISPLAY};
						font-size: 1.2em;
						font-weight: 400;
						color: ${colors.CHARCOAL};
						text-align: right;
					}
				}
			}

			.core-button {
				width: 12.6rem;
				margin-top: 1em;
				align-self: flex-end;
			}
		}
	}

	.overlay-close {
		visibility: hidden;
	}

	@media (max-width: 768px) {
		.person-profile {
			grid-column-gap: unset;
			align-items: center;
			padding-bottom: 2rem;
			border-bottom: 1px dashed ${colors.GREY_DS.G6};

			.profile-description {
				.profile-type {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
				}

				.profile-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
					color: ${colors.GREY_DS.G2};
				}
			}

			.core-number-picker {
				display: flex;
				align-items: center;
				margin-left: 0;

				.action-handle {
					height: 3.2rem;
					width: 3.2rem;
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

				.list-price {
					${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
					color: ${colors.GREY['44']};
				}
			}
		}
	}
`;

const TourPersonSelectionWrapper = styled.div`
	width: 100%;
	.price-label,
	.price-value {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

type PersonSelectionElementsProps = {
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
};

class PersonSelectionElements extends React.Component<PersonSelectionElementsProps> {
	onPickerChange = (type: any, value: any) => {
		const { id, onPeopleChange, selectionMap, pricing, groupSize } =
			this.props;
		const updatedSelectionMap = {
			...selectionMap,
			[type.toUpperCase()]: value,
		};
		this.sendAnalyticsEvent({
			selectionMap: updatedSelectionMap,
			personType: type,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap: updatedSelectionMap, groupSize },
		});
	};

	calcTotal = () => {
		const { finalProfilePersons, selectionMap } = this.props;
		return finalProfilePersons.reduce((sum: any, profile: any) => {
			const { type, listingPrice: price } = profile;
			return sum + selectionMap?.[type] * price;
		}, 0.0);
	};

	sendAnalyticsEvent = ({ selectionMap, personType }: any) => {
		const { id, booking, pricing } = this.props;
		const { inventoryStructure } = pricing;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		const tourFlowType = isMultiTour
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
		});
	};

	// @ts-expect-error TS(7006): Parameter 'profile' implicitly has an 'any' type.
	renderProfile = (profile, i, data, isOverlay = false) => {
		const {
			currency,
			selectionMap,
			id,
			// @ts-expect-error TS(2339): Property 'paxValidation' does not exist on type 'R... Remove this comment to see the full error message
			paxValidation,
			// @ts-expect-error TS(2339): Property 'paxAvailability' does not exist on type ... Remove this comment to see the full error message
			paxAvailability,
			// @ts-expect-error TS(2339): Property 'tour' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			tour,
			breakupByPaxType,
			isLivePricingEnabled,
		} = this.props;

		// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
		const bookingId = parseInt(id, 0);
		const isBroadwayShow = isBroadwayShowfromBookingUtils(bookingId);
		const { type, retailPrice: inventoryRetailPrice } = profile;
		const breakupPaxObject = breakupByPaxType[type];
		const { retailPrice: breakupRetailPrice } = breakupPaxObject ?? {};
		const isPriceFromBreakup = isLivePricingEnabled && breakupPaxObject;

		const price = isPriceFromBreakup
			? breakupRetailPrice
			: inventoryRetailPrice;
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

		const showPrice = isPriceFromBreakup
			? price
			: price * (isOverlay ? 1 : Math.max(selectionCount, 1));
		const profileText = getProfileText(ageFrom, ageTo);

		return (
			<div key={type} className='person-profile'>
				<div className='profile-description'>
					<LP className='profile-type'>
						{strings.CP_PERSON_TYPES[type]?.singular || displayName}
					</LP>
					<p className='profile-text'>{profileText}</p>
				</div>
				<NumberPicker
					value={selectionCount}
					minValue={minPax}
					maxValue={maxPax}
					onChange={value => {
						this.onPickerChange(type, value);
					}}
					step={isBroadwayShow ? 2 : 1}
				/>
				<div className='profile-price'>
					<p className='list-price'>
						<Text
							typeSetLabel={TYPE_LABELS.TABLE_LARGE_HEAVY}
							className='block'
							color={
								selectionCount
									? colors.GREY_DS.G2
									: colors.GREY_DS.G4a
							}
						>
							{' '}
							{formatPrice(showPrice, currency)}{' '}
							{isOverlay ? 'each' : ''}
						</Text>
					</p>
				</div>

				<Conditional if={description}>
					<div className='profile-description-field'>
						<p className='profile-description-field-text'>
							{description}
						</p>
					</div>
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
		} = this.props;
		return (
			<TourPersonSelectionWrapper className='mobile-person-selection'>
				<CorePersonSelection>
					{finalProfilePersons.map(this.renderProfile)}
				</CorePersonSelection>
				{breakup && (
					<>
						<div css={{ width: '100%' }}>
							<BookingPriceBreakup
								breakup={breakup}
								pricing={pricing}
								isStickyVariant={true}
								host={host}
								isCombo={isCombo}
								booking={booking}
							/>
						</div>
					</>
				)}
			</TourPersonSelectionWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const currentCityCode = state?.city?.currentCityCode;
	const product = getProduct(state, String(id));
	const booking = getBooking(state, String(id));
	const pricing = getPricing(state, String(id));
	const breakup = getBreakup(state, String(id));
	const inventory = getSelectedInventory(pricing, booking);
	const selectionMap = booking?.selectionMap || {};
	const groupSize = booking?.groupSize || 0;
	const priceProfile = getPriceProfile(pricing, booking);
	const finalProfilePersons = priceProfile?.persons;
	const { paxValidation, paxAvailability, tourId } = inventory || {};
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
	return {
		id,
		location,
		currentCity: state?.city?.citiesMap?.[currentCityCode],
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
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onPeopleChange({ id, pricing, people }) {
		dispatch(setBookingPeople({ id, pricing, people }));
	},
});

const PersonSelection = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PersonSelectionElements),
	),
);

export default PersonSelection;
