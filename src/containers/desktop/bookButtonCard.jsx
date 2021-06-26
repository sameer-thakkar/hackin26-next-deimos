import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import { Image } from '@headout/aer';
import { setBookingDate } from 'Actions/booking';
import ContentBookButton from 'Components/desktop/contentBookButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import DualMonthCalendar from './dualMonthBookingCalendar';
import {
	getBooking,
	getCitiesMap,
	getHost,
	getPricing,
	getUser,
} from 'Utils/stateUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import { computeDaysTillExperience, formatUsingMoment } from 'Utils/dateUtils';
import Conditional from 'Components/common/conditional';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getTourCityCode, hasComboVariants } from 'Utils/productUtils';
import { trackEvent } from 'Utils/analytics';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';

import { DropdownArrowSolidSvg } from 'Assets/svg/productPage';

class BookButtonCardElements extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		citiesMap: PropTypes.object.isRequired,
		user: PropTypes.object,
		cookies: PropTypes.object,
		host: PropTypes.string.isRequired,
		scrollToVariantSection: PropTypes.func,
	};

	state = {
		isCalendarOpen: false,
		isGetTicketsClicked: false,
		isTooltipOpen: false,
	};

	componentDidUpdate(prevProps) {
		const { product, pricing, booking, citiesMap } = this.props;
		const { booking: prevBooking } = prevProps;
		if (booking && prevBooking) {
			const { id, selectedDate: date } = booking;
			const { selectedDate: prevDate } = prevBooking;
			if (pricing && date && date !== prevDate) {
				const flowType = getAnalyticsFlowType(pricing);
				const timeZone = citiesMap.getIn([
					getTourCityCode(product),
					'timeZone',
				]);
				trackEvent({
					eventName: 'Experience Date Selected',
					'Tour Group ID': Number(id),
					'Flow Type': flowType,
					'Experience Date': date,
					'Lead Time Days': computeDaysTillExperience(date, timeZone),
				});
			}
		}
	}

	onClickDateSelector = () => {
		this.setState({ isGetTicketsClicked: false });
		this.showDateSelector();
	};

	onClickGetTickets = () => {
		this.showDateSelector();
		this.setState({ isGetTicketsClicked: true });
	};

	getDateSelector = () => {
		const { booking } = this.props;
		let dateSelected;
		if (booking) {
			const { selectedDate } = booking;
			dateSelected = selectedDate;
		}
		const text = dateSelected
			? formatUsingMoment(dateSelected, 'ddd, D MMM YYYY')
			: strings.BBC_CTA_SELECT_DATE;
		return (
			<div
				className='date-selection-wrapper'
				onClick={this.onClickDateSelector}
			>
				<LSpan className='date-selection-button'>{text}</LSpan>
				<div className='dropdown-div'>{this.dropdownArrowSolid}</div>
			</div>
		);
	};

	getBookingCalendarHTML = () => (
		<DualMonthCalendar
			shouldScrollIntoView
			id={String(this.props.product.get('id'))}
			onClose={() => this.setState({ isCalendarOpen: false })}
			isGetTicketsClicked={this.state.isGetTicketsClicked}
			useGetTicketsClicked={true}
			changeQueryOnSelection={false}
			excludedClassesForClosingCalendar={[
				'date-selection-wrapper',
				'date-selection-button',
				'dropdown-div',
				'dropdown-svg',
			]}
		/>
	);

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	cashWings = (
		<Image
			src={getImgixUrl({
				url: 'https://cdn-s3.headout.com/assets/gif/money.gif',
			})}
			width={3}
			height={3}
			tailwind='mr-.75'
		/>
	);

	dropdownArrowSolid = (<DropdownArrowSolidSvg className='dropdown-svg' />);

	render() {
		const {
			product,
			cookies,
			user,
			host,
			scrollToVariantSection,
		} = this.props;
		const { isCalendarOpen } = this.state;
		const { listingPrice, discountedFuturesListingPrice } = product;
		const isInventoryAvailable = !!listingPrice;
		const { cashbackValue } = listingPrice || {};
		return (
			<div>
				<div className='product-main-book-now-card'>
					<div className='content-wrapper'>
						<CashbackBlock
							product={product}
							cookies={cookies}
							host={host}
							user={user}
							isProductPage
						/>
						<Conditional if={cashbackValue && cashbackValue > 0}>
							<hr className='divider' />
						</Conditional>
						<div className='booker-bottom-wrapper'>
							{isInventoryAvailable ? (
								<TourBasicPriceWrapper product={product} />
							) : null}
							<Conditional
								if={
									isInventoryAvailable &&
									!hasComboVariants(product)
								}
							>
								{this.getDateSelector()}
							</Conditional>
							{isCalendarOpen
								? this.getBookingCalendarHTML()
								: null}
							<ContentBookButton
								openDateCalendar={this.onClickGetTickets}
								scrollToVariantSection={scrollToVariantSection}
							/>
							<Conditional if={!discountedFuturesListingPrice}>
								<BestPriceGuaranteed />
							</Conditional>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.router.query.id;
	return {
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		citiesMap: getCitiesMap(state),
		user: getUser(state),
		host: getHost(state),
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
