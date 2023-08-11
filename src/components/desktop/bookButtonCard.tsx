import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import BestPriceGuaranteed from 'Components/common/bestPriceGuaranteed';
import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { DropdownArrowSolidSvg } from 'Assets/svg/productPage';

import { checkIsMicroband, trackDateSelected } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience, formatUsingDayJS } from 'Utils/dateUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getTourCityCode, hasComboVariants } from 'Utils/productUtils';
import {
	getBooking,
	getCitiesMap,
	getDomainConfig,
	getHost,
	getPricing,
	getUser,
} from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate, setBookingTime } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import ContentBookButton from './contentBookButton';
import TourBasicPriceWrapper from './tourBasicPriceWrapper';

const BookNowCard = styled.div`
	font-family: ${fonts.HALYARD.TEXT};
	display: flex;
	flex-direction: column;
	position: relative;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8em;

	.date-selection-wrapper {
		height: 5em;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 0.4em;
		margin-top: 2.2em;
		display: flex;
		width: 100%;
		align-items: center;
		cursor: pointer;
		justify-content: space-between;

		:hover {
			box-shadow: 0 3px 4px ${colors.GREY.LIGHTEST};
		}

		&.is-disabled {
			cursor: not-allowed;

			:hover {
				box-shadow: none;
			}

			.date-selection-button {
				cursor: not-allowed;
			}
		}

		.date-selection-button {
			align-items: center;
			color: ${colors.GREY['44']};
			font-size: 1.5em;
			line-height: 1.5em;
			cursor: pointer;
			padding: 0 1em;
		}
	}

	.dropdown-div {
		width: 3.4em;
		height: 100%;
		background: ${colors.GREY.G7};
		display: flex;
		align-items: center;
		justify-content: center;

		.dropdown-svg {
			width: 1.2em;
			height: 1.2em;
			fill: ${colors.GREY['66']};
		}
	}
`;

const Divider = styled.hr`
	width: 100%;
	border-color: ${colors.GREY.E2};
`;

const BookerBottomWrapper = styled.div`
	padding: 1.8em 2em;
`;

type BookButtonCardElementsProps = {
	product?: any;
	pricing?: any;
	booking?: any;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onFetchPricing?: (...args: any[]) => any;
	resetBookingTime: (...args: any[]) => any;
	citiesMap?: any;
	user?: any;
	cookies?: any;
	inventory?: any;
	host: string;
	scrollToVariantSection?: (...args: any[]) => any;
};

type onFetchPricingArgs = {
	id: string | number;
	lang: string;
	selectedDate: string;
};

type BookButtonCardElementsState = any;

class BookButtonCardElements extends React.Component<
	BookButtonCardElementsProps,
	BookButtonCardElementsState
> {
	state = {
		isGetTicketsClicked: false,
		isTooltipOpen: false,
	};

	componentDidUpdate(prevProps: BookButtonCardElementsProps) {
		// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { product, pricing, booking, citiesMap, mbName } = this.props;
		const { booking: prevBooking } = prevProps;
		if (booking && prevBooking) {
			const { id, selectedDate: date } = booking;
			const { selectedDate: prevDate } = prevBooking;
			if (pricing && date && date !== prevDate) {
				const timeZone =
					citiesMap?.[getTourCityCode(product)]?.timeZone;
				// @ts-expect-error TS(2345): Argument of type '{ [x: string]: any; date: any; f... Remove this comment to see the full error message
				trackDateSelected({
					date,
					flowType: getAnalyticsFlowType(product),
					tgid: id,
					leadingDays: computeDaysTillExperience(date, timeZone),
					[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
				});
			}
		}
	}

	onClickDateSelector = () => {
		// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type... Remove this comment to see the full error message
		const { showDateSelector } = this.props;
		this.setState({ isGetTicketsClicked: false });
		showDateSelector();
	};

	onClickGetTickets = () => {
		// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type... Remove this comment to see the full error message
		const { showDateSelector } = this.props;
		this.setState({ isGetTicketsClicked: true });
		showDateSelector();
	};

	trackDateSelected = ({ id, date, tourId }: any) => {
		// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { citiesMap, product, mbName } = this.props;
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		// @ts-expect-error TS(2345): Argument of type '{ [x: string]: any; tourId: any;... Remove this comment to see the full error message
		trackDateSelected({
			// flowType,
			tourId,
			tgid: id,
			date,
			leadingDays: computeDaysTillExperience(date, timeZone),
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});
	};

	getBookingCalendarHTML = () => {
		const {
			// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type... Remove this comment to see the full error message
			showDateSelector,
			product,
			onTimeChange,
			onFetchPricing,
			resetBookingTime,
		} = this.props;
		const { isGetTicketsClicked } = this.state;
		const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;

		return (
			<Calendar
				id={String(product?.id)}
				trackDateSelected={this.trackDateSelected}
				onClose={showDateSelector}
				changeQueryOnSelection={false}
				trackCalendarDateSelected={!isSeatmap}
				onTimeChange={onTimeChange}
				isGetTicketsClicked={isGetTicketsClicked}
				useGetTicketsClicked={!isSeatmap}
				showTimeSlots={isSeatmap}
				onFetchPricing={onFetchPricing}
				isSeatmap={isSeatmap}
				afterDateChange={() => {
					resetBookingTime({ id: String(product?.id) });
				}}
				excludedClassesForClosingCalendar={[
					'date-selection-wrapper',
					'date-selection-button',
					'dropdown-div',
					'dropdown-svg',
				]}
			/>
		);
	};

	getDateSelector = () => {
		const { booking, pricing } = this.props;
		let dateSelected,
			isDisabled = false;

		if (pricing) {
			const { inventoryMap } = pricing;
			isDisabled = inventoryMap
				? !Object.keys(inventoryMap).length
				: false;
		}
		if (booking) {
			const { selectedDate } = booking;
			dateSelected = selectedDate;
		}
		const text = dateSelected
			? formatUsingDayJS(dateSelected, 'ddd, D MMM YYYY')
			: strings.BBC_CTA_SELECT_DATE;
		const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
			if (!isDisabled && e.key === 'Enter') this.onClickDateSelector();
		};
		return (
			<div
				className={`date-selection-wrapper ${
					isDisabled ? 'is-disabled' : ''
				}`}
				onClick={!isDisabled ? this.onClickDateSelector : () => {}}
				onKeyDown={handleKeyPress}
				role='button'
				tabIndex={0}
			>
				<LSpan className='date-selection-button'>{text}</LSpan>
				<div className='dropdown-div'>{this.dropdownArrowSolid}</div>
			</div>
		);
	};

	dropdownArrowSolid = (<DropdownArrowSolidSvg className='dropdown-svg' />);

	render() {
		const {
			product,
			cookies,
			user,
			host,
			scrollToVariantSection,
			// @ts-expect-error TS(2339): Property 'isCalendarOpen' does not exist on type '... Remove this comment to see the full error message
			isCalendarOpen,
			// @ts-expect-error TS(2339): Property 'showCashbackInfo' does not exist on type... Remove this comment to see the full error message
			showCashbackInfo,
		} = this.props;
		const { listingPrice } = product;
		const isInventoryAvailable = !!listingPrice;
		const { cashbackValue } = listingPrice || {};

		return (
			<BookNowCard>
				<Conditional if={showCashbackInfo}>
					<CashbackBlock
						product={product}
						cookies={cookies}
						host={host}
						user={user}
						// @ts-expect-error TS(2322): Type '{ product: any; cookies: any; host: string; ... Remove this comment to see the full error message
						isProductPage
					/>
				</Conditional>

				<Conditional
					if={cashbackValue && cashbackValue > 0 && showCashbackInfo}
				>
					<Divider />
				</Conditional>
				<BookerBottomWrapper>
					<Conditional if={isInventoryAvailable}>
						<TourBasicPriceWrapper product={product} />
					</Conditional>

					<Conditional
						if={
							product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
							isInventoryAvailable &&
							!hasComboVariants(product) &&
							!isTourGroupOpenDated(product)
						}
					>
						{this.getDateSelector()}
					</Conditional>

					<Conditional if={isTourGroupOpenDated(product)}>
						<BookNowTravelLaterBanner />
					</Conditional>
					{isCalendarOpen ? this.getBookingCalendarHTML() : null}
					<ContentBookButton
						openDateCalendar={this.onClickGetTickets}
						scrollToVariantSection={scrollToVariantSection}
					/>
					<BestPriceGuaranteed />
				</BookerBottomWrapper>
			</BookNowCard>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.router.query.id;
	const { name, showCashbackInfo } = getDomainConfig(state);

	return {
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		citiesMap: getCitiesMap(state),
		user: getUser(state),
		host: getHost(state),
		mbName: name,
		showCashbackInfo,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time, defaultSelection }: any) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
	},
	onFetchPricing({ id, lang, selectedDate }: onFetchPricingArgs) {
		const dateRange = getDateWeekRange({ selectedDate }) ?? {};
		return dispatch(
			fetchPricingForRange({
				productId: id,
				lang: lang,
				useSeatmapPrices: true,
				selectedDate,
				flushExistingInventories: true,
				...dateRange,
			}),
		);
	},
	resetBookingTime({ id }: { id: string }) {
		dispatch(setBookingTime({ id, time: null }));
	},
});

const BookButtonCard = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BookButtonCardElements),
	),
);

export default BookButtonCard;
