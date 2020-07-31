import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import { Image } from '@headout/aer';
import { setBookingDate } from 'Actions/booking';
import EmbedSvg from 'Components/common/embedSVG';
import ContentBookButton from 'Components/desktop/contentBookButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import DualMonthCalendar from './dualMonthBookingCalendar';
import StateUtils from 'Utils/stateUtils';
import ImageUtils from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';
import Conditional from 'Components/common/conditional';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import ProductPageSvg from 'Static/svg/product-page.svg';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import ProductUtils from 'Utils/productUtils';
import { trackEvent } from 'Utils/analytics';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';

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
					ProductUtils.getTourCityCode(product),
					'timeZone',
				]);
				trackEvent({
					eventName: 'Experience Date Selected',
					'Tour Group ID': Number(id),
					'Flow Type': flowType,
					'Experience Date': date,
					'Lead Time Days': DateUtils.computeDaysTillExperience(
						date,
						timeZone,
					),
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
			? DateUtils.formatUsingMoment(dateSelected, 'ddd, MMM D YYYY')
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
			src={ImageUtils.getImgixUrl({
				url: 'https://cdn-s3.headout.com/assets/gif/money.gif',
			})}
			width={3}
			height={3}
			tailwind='mr-.75'
		/>
	);

	dropdownArrowSolid = (
		<EmbedSvg
			className='dropdown-svg'
			path={ProductPageSvg}
			symbolID='dropdown-arrow-solid'
		/>
	);

	render() {
		const { product, cookies, user, host } = this.props;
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
							<Conditional if={isInventoryAvailable}>
								{this.getDateSelector()}
							</Conditional>
							{isCalendarOpen
								? this.getBookingCalendarHTML()
								: null}
							<ContentBookButton
								openDateCalendar={this.onClickGetTickets}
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
		booking: StateUtils.getBooking(state, id),
		pricing: StateUtils.getPricing(state, id),
		citiesMap: StateUtils.getCitiesMap(state),
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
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
