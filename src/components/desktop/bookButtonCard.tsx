import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import BestPriceGuaranteed from 'Components/common/bestPriceGuaranteed';
import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { DropdownArrowSolidSvg } from 'Assets/svg/productPage';

import {
	checkIsMicroband,
	getExperiencePageEventCommonProperties,
	trackDateSelected,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getAvailableToursCount,
	isExternalSeatmapProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience, formatUsingDayJS } from 'Utils/dateUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import {
	getCashbackAmount,
	getTourCityCode,
	hasComboVariants,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getDomainConfig,
	getHost,
	getPricing,
	getUser,
} from 'Utils/stateUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import { setBookingDate, setBookingTime } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { ANALYTICS_FLOW_TYPE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import CashbackSliver from './product/cashbackSliver';
import ContentBookButton from './contentBookButton';
import TourBasicPriceWrapper from './tourBasicPriceWrapper';

const BookNowCard = styled.div<{ $isRedesigned?: boolean }>`
	font-family: ${fonts.HALYARD.TEXT};
	display: flex;
	flex-direction: column;
	position: relative;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8em;
	border-radius: ${({ $isRedesigned }) => ($isRedesigned ? '1.6' : '0.8')}rem;
	background: ${colors.WHITE};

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

		&.is-redesigned {
			height: 4.8rem;
			border-radius: 0.8rem;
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
	lang?: string;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onFetchPricing?: (...args: any[]) => any;
	resetBookingTime: (...args: any[]) => any;
	citiesMap?: any;
	user?: any;
	cookies?: any;
	inventory?: any;
	host: string;
	showCashbackInfo?: boolean;
	isCalendarOpen?: boolean;
	scrollToVariantSection?: (...args: any[]) => any;
	isButtonLoading?: boolean;
	setIsButtonLoading: (state: boolean) => void;
	isRedesignedExperiment?: boolean;
	mbName?: string;
	getInventoryData?: (...args: any[]) => any;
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
		isCashbackModalOpen: false,
	};

	componentDidUpdate(prevProps: BookButtonCardElementsProps) {
		const {
			product,
			pricing,
			booking,
			citiesMap,
			mbName,
			getInventoryData,
		} = this.props;
		const { booking: prevBooking } = prevProps;
		if (booking && prevBooking) {
			const { id, selectedDate: date, selectedTourId: tourId } = booking;
			const { selectedDate: prevDate } = prevBooking;
			if (pricing && date && date !== prevDate) {
				const timeZone =
					citiesMap?.[getTourCityCode(product)]?.timeZone;
				const flowType = getAnalyticsFlowType(product);
				const inventoryData = getInventoryData?.(tourId);
				const availableToursCount =
					flowType === ANALYTICS_FLOW_TYPE.MULTI_TOUR ||
					flowType === ANALYTICS_FLOW_TYPE.SINGLE_TOUR
						? getAvailableToursCount(inventoryData, date)
						: null;

				trackDateSelected({
					date,
					flowType,
					tgid: id,
					leadingDays: computeDaysTillExperience(date, timeZone),
					availableToursCount,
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
		const { citiesMap, product, mbName, getInventoryData } = this.props;
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		const inventoryData = getInventoryData?.(tourId);
		const flowType = getAnalyticsFlowType(product);
		const availableToursCount =
			flowType === ANALYTICS_FLOW_TYPE.MULTI_TOUR ||
			flowType === ANALYTICS_FLOW_TYPE.SINGLE_TOUR
				? getAvailableToursCount(inventoryData, date)
				: null;

		trackDateSelected({
			tourId,
			tgid: id,
			date,
			leadingDays: computeDaysTillExperience(date, timeZone),
			availableToursCount,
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
		const isSeatmap =
			product?.flowType === BOOKING_FLOW_TYPE.SEATMAP ||
			isExternalSeatmapProduct(product);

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
		const { booking, pricing, isRedesignedExperiment } = this.props;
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
				className={classNames('date-selection-wrapper', {
					'is-disabled': isDisabled,
					'is-redesigned': isRedesignedExperiment,
				})}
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

	trackCashbackPopupOpened = () => {
		trackEvent({
			eventName: 'Tooltip Viewed',
			[ANALYTICS_PROPERTIES.TOOLTIP_TYPE]: 'cashback',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	dropdownArrowSolid = (<DropdownArrowSolidSvg className='dropdown-svg' />);

	render() {
		const {
			product,
			cookies,
			lang,
			user,
			host,
			scrollToVariantSection,
			isCalendarOpen,
			showCashbackInfo,
			isButtonLoading,
			setIsButtonLoading,
			isRedesignedExperiment,
		} = this.props;
		const { listingPrice, flowType } = product;
		const isInventoryAvailable = !!listingPrice;
		const { cashbackValue } = listingPrice || {};
		const cashbackAmount = getCashbackAmount(product, lang);

		return (
			<>
				<BookNowCard $isRedesigned={isRedesignedExperiment}>
					<Conditional
						if={showCashbackInfo && !isRedesignedExperiment}
					>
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
						if={
							cashbackValue &&
							cashbackValue > 0 &&
							showCashbackInfo &&
							!isRedesignedExperiment
						}
					>
						<Divider />
					</Conditional>
					<BookerBottomWrapper>
						<Conditional if={isInventoryAvailable}>
							<TourBasicPriceWrapper
								product={product}
								isRedesignedExperiment={isRedesignedExperiment}
							/>
						</Conditional>

						<Conditional
							if={
								flowType &&
								flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
								flowType &&
								flowType !==
									BOOKING_FLOW_TYPE.AIRPORT_TRANSFER &&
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
							isButtonLoading={isButtonLoading}
							setIsButtonLoading={setIsButtonLoading}
							openDateCalendar={this.onClickGetTickets}
							scrollToVariantSection={scrollToVariantSection}
						/>

						<Conditional if={!isRedesignedExperiment}>
							<BestPriceGuaranteed />
						</Conditional>
					</BookerBottomWrapper>
				</BookNowCard>

				<Conditional
					if={
						showCashbackInfo &&
						isRedesignedExperiment &&
						!!cashbackAmount
					}
				>
					<CashbackSliver
						cashback={cashbackAmount!}
						onSliverClicked={this.trackCashbackPopupOpened}
					/>
				</Conditional>
			</>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.router.query.id;
	const { name, showCashbackInfo } = getDomainConfig(state);
	const getInventoryData = (tourId: any) =>
		getCalendarInventories(state, id, tourId);

	return {
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		citiesMap: getCitiesMap(state),
		user: getUser(state),
		host: getHost(state),
		mbName: name,
		showCashbackInfo,
		getInventoryData,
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
