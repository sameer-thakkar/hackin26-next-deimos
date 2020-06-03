import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { Image } from '@headout/aer';
import { setBookingDate } from 'Actions/booking';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ContentBookButton from 'Components/desktop/contentBookButton';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import { DISNEY_SHOWS_PRODUCT_IDS } from 'Constants/constants';
import DualMonthCalendar from './dualMonthBookingCalendar';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import ImageUtils from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';
import Conditional from 'Components/core/common/conditional';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import ProductPageSvg from 'Static/svg/product-page.svg';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';

const NUMBER_OF_TICKET_DOTS = 19;

class BookButtonCardClass extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		user: PropTypes.object,
		cookies: PropTypes.object,
		host: PropTypes.string.isRequired,
	};

	state = {
		isCalendarOpen: false,
		isGetTicketsClicked: false,
		isTooltipOpen: false,
	};

	onClickDateSelector = () => {
		this.setState({ isGetTicketsClicked: false });
		this.showDateSelector();
	};

	onClickGetTickets = () => {
		this.showDateSelector();
		this.setState({ isGetTicketsClicked: true });
	};

	getDateSelector = () => {
		const { selectedDate } = this.props.booking;
		const text = selectedDate
			? DateUtils.formatUsingMoment(selectedDate, 'ddd, MMM D YYYY')
			: strings.BBC_CTA_SELECT_DATE;
		return (
			<div
				className='date-selection-wrapper'
				onClick={this.onClickDateSelector}
			>
				<LSpan className='date-selection-button'>{text}</LSpan>
			</div>
		);
	};

	getBookingCalendarHTML() {
		return (
			<DualMonthCalendar
				shouldScrollIntoView
				id={String(this.props.product.get('id'))}
				onClose={() => this.setState({ isCalendarOpen: false })}
				isGetTicketsClicked={this.state.isGetTicketsClicked}
				useGetTicketsClicked={true}
				excludedClassesForClosingCalendar={[
					'date-selection-wrapper',
					'date-selection-button',
					'dropdown-div',
					'dropdown-svg',
				]}
			/>
		);
	}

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
		return (
			<div>
				<div className='product-main-book-now-card'>
					<LSpan className='heading-text'>
						{strings.DISCOUNTED_FUTURE.CHECK_AVAILABILITY}
					</LSpan>
					<LSpan className='sub-heading-text'>
						{strings.DISCOUNTED_FUTURE.SELECT_DATE_TIME}
					</LSpan>
					<div className='content-wrapper'>
						<CashbackBlock
							product={product}
							cookies={cookies}
							host={host}
							user={user}
						/>
						<hr className='divider' />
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
							{/*<ContentBookButton*/}
							{/*	openDateCalendar={this.onClickGetTickets}*/}
							{/*/>*/}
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
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const BookButtonCard = connect(
	mapStateToProps,
	mapDispatchToProps,
)(BookButtonCardClass);

export default withRouter(BookButtonCard);
