import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import { setBookingDate } from 'Actions/booking';
import ContentBookButton from './contentBookButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BestPriceGuaranteed from 'Components/desktop/productPageRevamped/bestPriceGuaranteed';
import Calendar from 'Containers/common/calendar';
import {
	getBooking,
	getCitiesMap,
	getDomainConfig,
	getHost,
	getPricing,
	getSandboxID,
	getUser,
} from 'Utils/stateUtils';
import { strings } from 'Constants/strings';
import { computeDaysTillExperience, formatUsingMoment } from 'Utils/dateUtils';
import Conditional from 'Components/common/conditional';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getTourCityCode, hasComboVariants } from 'Utils/productUtils';
import { trackDateSelected } from 'Utils/analytics';
import TourBasicPriceWrapper from './tourBasicPriceWrapper';

import { DropdownArrowSolidSvg } from 'Assets/svg/productPage';
import styled from 'styled-components';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import { CashbackBlock } from 'Components/common/productPageRevamped/cashbackBlock';
import { BookNowTravelLaterBanner } from 'Components/common/productPageRevamped/bookNowTravelLaterBanner';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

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

		transition: all 0.7s ease;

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

class BookButtonCardElements extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onDateChange: PropTypes.func,
		citiesMap: PropTypes.object,
		user: PropTypes.object,
		cookies: PropTypes.object,
		host: PropTypes.string.isRequired,
		scrollToVariantSection: PropTypes.func,
	};

	state = {
		isGetTicketsClicked: false,
		isTooltipOpen: false,
	};

	componentDidUpdate(prevProps) {
		const { product, pricing, booking, citiesMap, mbName } = this.props;
		const { booking: prevBooking } = prevProps;
		if (booking && prevBooking) {
			const { id, selectedDate: date } = booking;
			const { selectedDate: prevDate } = prevBooking;
			if (pricing && date && date !== prevDate) {
				const timeZone =
					citiesMap?.[getTourCityCode(product)]?.timeZone;
				trackDateSelected({
					date,
					flowType: getAnalyticsFlowType(pricing),
					tgid: id,
					leadingDays: computeDaysTillExperience(date, timeZone),
					[ANALYTICS_PROPERTIES.MB_NAME]:
						mbName === 'Headout' ? null : mbName,
				});
			}
		}
	}

	onClickDateSelector = () => {
		const { showDateSelector } = this.props;
		this.setState({ isGetTicketsClicked: false });
		showDateSelector();
	};

	onClickGetTickets = () => {
		const { showDateSelector } = this.props;
		showDateSelector();
		this.setState({ isGetTicketsClicked: true });
	};

	trackDateSelected = ({ id, date, tourId }) => {
		const { pricing, citiesMap, product, mbName } = this.props;
		// const flowType = getAnalyticsFlowType(pricing);
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		trackDateSelected({
			// flowType,
			tourId,
			tgid: id,
			date,
			leadingDays: computeDaysTillExperience(date, timeZone),
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});
	};

	getBookingCalendarHTML = () => {
		const { product, showDateSelector } = this.props;
		const { isGetTicketsClicked } = this.state;

		return (
			<Calendar
				id={String(product?.id)}
				trackDateSelected={this.trackDateSelected}
				onClose={showDateSelector}
				isGetTicketsClicked={isGetTicketsClicked}
				useGetTicketsClicked
				changeQueryOnSelection={false}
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
				? Object.keys(inventoryMap).length
					? false
					: true
				: false;
		}
		if (booking) {
			const { selectedDate } = booking;
			dateSelected = selectedDate;
		}
		const text = dateSelected
			? formatUsingMoment(dateSelected, 'ddd, D MMM YYYY')
			: strings.BBC_CTA_SELECT_DATE;
		return (
			<div
				className={`date-selection-wrapper ${
					isDisabled ? 'is-disabled' : ''
				}`}
				onClick={!isDisabled ? this.onClickDateSelector : () => {}}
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
			isCalendarOpen,
			showCashbackInfo,
		} = this.props;
		const { listingPrice, discountedFuturesListingPrice } = product;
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
						isProductPage
					/>
				</Conditional>
				<Conditional
					if={cashbackValue && cashbackValue > 0 && showCashbackInfo}
				>
					<Divider />
				</Conditional>
				<BookerBottomWrapper>
					{isInventoryAvailable ? (
						<TourBasicPriceWrapper product={product} />
					) : null}
					<Conditional
						if={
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
					<Conditional if={!discountedFuturesListingPrice}>
						<BestPriceGuaranteed />
					</Conditional>
				</BookerBottomWrapper>
			</BookNowCard>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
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

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const BookButtonCard = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BookButtonCardElements),
	),
);

export default BookButtonCard;
