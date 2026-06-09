import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCitiesMap } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import withCookies from 'HOC/withCookies';

import Calendar from 'Containers/common/calendar';

import { BookNowTravelLaterBanner } from 'Components/common/bookNowTravelLaterBanner';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ContentBookButton from 'Components/desktop/contentBookButton';

import { DropdownArrowSolidSvg } from 'Assets/svg/productPage';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience, formatUsingDayJS } from 'Utils/dateUtils';
import { getDateWeekRange } from 'Utils/pricingUtils';
import {
	getCashbackAmount,
	getTourCityCode,
	hasComboVariants,
	isLttCollectionId,
} from 'Utils/productUtils';
import {
	getBooking,
	getCalendarInventories,
	getDomainConfig,
	getHost,
	getPricing,
	getUser,
} from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';

import { fetchPricingForRange } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	CALENDAR_CONSTS,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CashbackSliver = dynamic(
	() =>
		import(
			/* webchunkName: 'CashbackSliver' */ 'Components/desktop/product/cashbackSliver'
		),
);
const TourBasicPriceWrapper = dynamic(
	() =>
		import(
			/* webchunkName: 'TourBasicPriceWrapper' */ 'Components/desktop/tourBasicPriceWrapper'
		),
);

const BookNowCard = styled.div`
	font-family: ${fonts.HALYARD.TEXT};
	display: flex;
	flex-direction: column;
	position: relative;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 1rem;
	background: ${colors.WHITE};

	.date-selection-wrapper {
		overflow: hidden;
		height: 3rem;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 0.75rem;
		margin-top: 1.375rem;
		display: flex;
		width: 100%;
		align-items: center;
		cursor: pointer;
		justify-content: space-between;

		:hover {
			box-shadow: 0 3px 4px ${colors.GREY.LIGHTEST};
		}

		:focus {
			outline: none;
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
			font-size: 0.9375rem;
			line-height: 0.9375rem;
			cursor: pointer;
			padding: 0 0.9375rem;
		}
	}

	.dropdown-div {
		width: 2.125rem;
		height: 100%;
		background: ${colors.GREY.G7};
		display: flex;
		align-items: center;
		justify-content: center;

		.dropdown-svg {
			width: 0.75rem;
			height: 0.75rem;
			fill: ${colors.GREY['66']};
		}
	}
`;

const BookerBottomWrapper = styled.div`
	padding: 1.125rem 1.25rem;
`;

type BookButtonCardElementsProps = {
	product?: any;
	pricing?: any;
	booking?: any;
	intl: TIntlAdapter<string, string>;
	lang?: string;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onFetchPricing?: (...args: any[]) => any;
	resetBookingTime: (...args: any[]) => any;
	cities?: any;
	user?: any;
	cookies?: any;
	inventory?: any;
	host: string;
	showCashbackInfo?: boolean;
	isCalendarOpen?: boolean;
	scrollToVariantSection?: (...args: any[]) => any;
	isButtonLoading?: boolean;
	setIsButtonLoading: (state: boolean) => void;
	mbName?: string;
	getInventoryData?: (...args: any[]) => any;
	resetBookingPax: (...args: any[]) => any;
	resetBookingVariant: (...args: any[]) => any;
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
		isTooltipOpen: false,
		isCashbackModalOpen: false,
	};

	componentDidUpdate(prevProps: BookButtonCardElementsProps) {
		const { product, pricing, booking, cities, mbName, getInventoryData } =
			this.props;
		const { booking: prevBooking } = prevProps;
		if (booking && prevBooking) {
			const { id, selectedDate: date, selectedTourId: tourId } = booking;
			const { selectedDate: prevDate } = prevBooking;
			if (pricing && date && date !== prevDate) {
				const timeZone = cities?.[getTourCityCode(product)]?.timeZone;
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
		showDateSelector();
	};

	onClickGetTickets = () => {
		// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type... Remove this comment to see the full error message
		const { showDateSelector } = this.props;
		showDateSelector();
	};

	trackDateSelected = ({ id, date, tourId }: any) => {
		const { cities, product, mbName, getInventoryData } = this.props;
		const timeZone = cities?.[getTourCityCode(product)]?.timeZone;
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

	handleCalendarClose = (args: any) => {
		// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type
		const { showDateSelector, product, booking, lang } = this.props;

		if (args?.isFromTimeSlot) return;

		if (args?.isOverlayClicked) {
			showDateSelector();
		} else {
			routeToBookingFlow(product?.id, booking, { lang }, true, product);
		}
	};

	getBookingCalendarHTML = () => {
		const {
			// @ts-expect-error TS(2339): Property 'showDateSelector' does not exist on type... Remove this comment to see the full error message
			showDateSelector,
			product,
			isCalendarOpen,
			onTimeChange,
			onFetchPricing,
			resetBookingTime,
			resetBookingPax,
			resetBookingVariant,
		} = this.props;
		const isSeatmap =
			product?.flowType === BOOKING_FLOW_TYPE.SEATMAP ||
			isExternalSeatmapProduct(product);

		const isBroadway = product?.flowType === BOOKING_FLOW_TYPE.RESERVATION;

		const isLtt = isLttCollectionId(product);

		return (
			<Calendar
				id={String(product?.id)}
				trackDateSelected={this.trackDateSelected}
				onClose={
					!isBroadway ? showDateSelector : this.handleCalendarClose
				}
				changeQueryOnSelection
				trackCalendarDateSelected={!isSeatmap}
				onTimeChange={onTimeChange}
				routeToSelectOnCheckAvailability={!isBroadway && !isSeatmap}
				showTimeSlots={isSeatmap || isBroadway}
				onFetchPricing={onFetchPricing}
				isSeatmap={isSeatmap}
				afterDateChange={() => {
					resetBookingTime({ id: String(product?.id) });
					resetBookingPax({ id: String(product?.id) });
					resetBookingVariant({ id: String(product?.id) });
				}}
				calendarTypeOverride={
					isBroadway
						? CALENDAR_CONSTS.CAL_TYPES.REGULAR_CALENDAR
						: null
				}
				isBroadway={isBroadway}
				isLtt={isLtt}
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
		const { booking, pricing, intl } = this.props;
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
			: intl.t('BBC_CTA_SELECT_DATE');
		const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
			if (!isDisabled && e.key === 'Enter') this.onClickDateSelector();
		};
		return (
			<div
				className={classNames('date-selection-wrapper', {
					'is-disabled': isDisabled,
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
			lang,
			scrollToVariantSection,
			isCalendarOpen,
			showCashbackInfo,
			isButtonLoading,
			setIsButtonLoading,
			inventory,
		} = this.props;
		const { listingPrice, flowType } = product;
		const isInventoryAvailable = !!listingPrice;
		const cashbackAmount = getCashbackAmount(product, lang);
		const isBroadway = product?.flowType === BOOKING_FLOW_TYPE.RESERVATION;

		return (
			<>
				<BookNowCard>
					<BookerBottomWrapper>
						<Conditional if={isInventoryAvailable}>
							<TourBasicPriceWrapper product={product} />
						</Conditional>

						<Conditional
							if={
								![
									BOOKING_FLOW_TYPE.SEATMAP,
									BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER,
								].includes(flowType) &&
								isInventoryAvailable &&
								!hasComboVariants(product) &&
								!isTourGroupOpenDated(product) &&
								!isBroadway
							}
						>
							{this.getDateSelector()}
						</Conditional>

						<Conditional if={isTourGroupOpenDated(product)}>
							<BookNowTravelLaterBanner />
						</Conditional>

						{isCalendarOpen ? this.getBookingCalendarHTML() : null}

						<ContentBookButton
							id={product?.id}
							product={product}
							lang={lang}
							inventoryData={inventory}
							isButtonLoading={isButtonLoading}
							setIsButtonLoading={setIsButtonLoading}
							openDateCalendar={this.onClickGetTickets}
							scrollToVariantSection={scrollToVariantSection}
						/>
					</BookerBottomWrapper>
				</BookNowCard>

				<Conditional if={showCashbackInfo && !!cashbackAmount}>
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
	const zState = ownProps?.zState ?? {};
	const id = ownProps.router.query.id || ownProps.product?.id;
	const { name, showCashbackInfo } = getDomainConfig(state);
	const getInventoryData = (tourId: any) =>
		getCalendarInventories(state, id, tourId);

	return {
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		cities: getCitiesMap(zState),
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
				selectedDate,
				flushExistingInventories: true,
				...dateRange,
			}),
		);
	},
	resetBookingTime({ id }: { id: string }) {
		dispatch(setBookingTime({ id, time: null }));
	},

	resetBookingPax({ id, pricing }: { id: string; pricing: any }) {
		dispatch(
			setBookingPeople({
				id,
				pricing,
				people: {
					selectionMap: null,
					groupSize: null,
				},
			}),
		);
	},

	resetBookingVariant({ id }: { id: string }) {
		dispatch(
			setBookingTourId({
				id,
				tourId: null,
				defaultSelection: true,
			}),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: null,
				defaultSelection: true,
			}),
		);
	},
});

const selectBookButtonCardZState = (state: TStoreState) => ({
	cities: getCitiesMap(state),
});

const ConnectedBookButtonCardElements = (ownProps: any) => {
	const zState = useZStore(selectBookButtonCardZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<BookButtonCardElements
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const BookButtonCard = withRouter(withCookies(ConnectedBookButtonCardElements));

export default BookButtonCard as React.ComponentType<any>;
