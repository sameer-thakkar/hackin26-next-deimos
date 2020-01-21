import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import smoothScroll from 'smoothscroll';
import { setBookingDate } from 'Actions/booking';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ContentBookButton from 'Components/desktop/contentBookButton';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import LoginWrapper from 'Components/common/loginWrapper';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import { DISNEY_SHOWS_PRODUCT_IDS } from 'Constants/constants';
import DualMonthCalendar from './dualMonthBookingCalendar';
import StateUtils from 'Utils/stateUtils';
import ProductUtils from 'Utils/productUtils';
import Gen from 'Utils/gen';
import { topPosition } from 'Utils/scrollUtils';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';
import Conditional from 'Components/core/common/conditional';
import { showCashbackInfoSection } from 'Utils/bookingFlowUtils';

const NUMBER_OF_TICKET_DOTS = 19;

class BookButtonCardClass extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		user: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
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

	getBasicPriceWrapper() {
		const { product } = this.props;
		const { currency, listingPrice } = product;
		const {
			finalPrice,
			originalPrice,
			bestDiscount,
			otherPricesExist,
		} = listingPrice;
		return (
			<div className='basic-price-wrapper'>
				{otherPricesExist && (
					<div className='from-text'>
						<LSpan>{strings.BBC_FROM}</LSpan>
					</div>
				)}
				<div className='listing-price'>
					<div className='final-price-text'>
						{Gen.formatPrice(finalPrice, currency)}
					</div>
					{originalPrice > finalPrice && (
						<div className='original-price-text'>
							{Gen.formatPrice(originalPrice, currency)}
						</div>
					)}
				</div>
				{bestDiscount >= 3 && (
					<div className='listing-cta'>
						<LSpan className='discount-percentage'>
							{this.currencyTease}
							{strings.formatString(
								strings.BBC_BEST_DISCOUNT,
								bestDiscount,
							)}
						</LSpan>
					</div>
				)}
			</div>
		);
	}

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
				<div className='dropdown-div'>{this.dropdownArrowSolid}</div>
			</div>
		);
	};

	getBookingCalendarHTML() {
		const {booking, pricing, product} = this.props;
		return (
			<DualMonthCalendar
				id={String(product.get('id'))}
				onClose={() => this.setState({ isCalendarOpen: false })}
				isGetTicketsClicked={this.state.isGetTicketsClicked}
				useGetTicketsClicked={true}
				excludedClassesForClosingCalendar={[
					'date-selection-wrapper',
					'date-selection-button',
					'dropdown-div',
					'dropdown-svg',
				]}
				product={product}
				boooking={booking}
				pricing={pricing}
			/>
		);
	}

	showDateSelector = () => {
		// Note: page should scroll to calendar top. But calendar is not in dom.
		// Hence doing it in setState Callback
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen }, () => {
			const domElement = document.querySelector('.basic-price-wrapper');
			if (window.pageYOffset < 350) {
				smoothScroll(topPosition(domElement), 800);
			}
		});
	};

	productPageSvg = require('static/svg/product-page.svg');

	cashWings = <EmbedSvg path={this.productPageSvg} symbolID='cash-wings' />;

	currencyTease = (
		<EmbedSvg path={this.productPageSvg} symbolID='currency-tease' />
	);

	dropdownArrowSolid = (
		<EmbedSvg
			className='dropdown-svg'
			path={this.productPageSvg}
			symbolID='dropdown-arrow-solid'
		/>
	);

	render() {
		const { product, cookies, user, host } = this.props;
		const { isCalendarOpen } = this.state;
		const { listingPrice, id } = product;
		const isInventoryAvailable = !!listingPrice;
		const cashbackText = ProductUtils.getCashbackString(product);
		const cashbackAmount = ProductUtils.getCashbackAmount(product);
		const tooltipText = user ? (
			<div className='product-page-tooltip'>
				<LSpan>
					{strings.formatString(
						strings.BBC_CASHBACK_INFO,
						cashbackAmount || '',
					)}
				</LSpan>
			</div>
		) : (
			<div>
				<LSpan>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAmount || '',
					)}
				</LSpan>
				<LoginWrapper user={user} />
			</div>
		);
		return (
			<div>
				<div className='product-main-book-now-card'>
					<div className='content-wrapper'>
						<div className='booker-bottom-wrapper'>
							<Conditional
								if={
									cashbackText &&
									showCashbackInfoSection(cookies, host)
								}
							>
								<div className='cashback-info-section'>
									<div className='display-flex'>
										{this.cashWings}
										<BreakupItemTooltip
											text={cashbackText}
											tooltipHTML={tooltipText}
											position='tr'
											triggerCondition='HOVER'
										/>
									</div>
								</div>
							</Conditional>
							{isInventoryAvailable
								? this.getBasicPriceWrapper()
								: null}
							<Conditional if={isInventoryAvailable}>
								{this.getDateSelector()}
							</Conditional>
							{isCalendarOpen
								? this.getBookingCalendarHTML()
								: null}
							<ContentBookButton
								openDateCalendar={this.onClickGetTickets}
								id={id}
							/>
						</div>
						{isInventoryAvailable &&
						!DISNEY_SHOWS_PRODUCT_IDS.includes(id) ? (
							<div>
								<div className='cuts-and-line'>
									<div className='cut-left' />
									<div className='ticket-dotted-line'>
										{[...Array(NUMBER_OF_TICKET_DOTS)].map(
											(_, i) => (
												<div
													className='ticket-dot'
													key={i}
												>
													.
												</div>
											),
										)}
									</div>
									<div className='cut-right' />
								</div>
								<BestPriceGuaranteed />
							</div>
						) : null}
					</div>
				</div>
			</div>
		);
	}
}
const mapStateToProps = (state, ownProps) => ({
	booking: StateUtils.getBooking(state, ownProps.id),
	pricing: StateUtils.getPricing(state, ownProps.id),
	user: StateUtils.getUser(state),
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});
const BookButtonCard = connect(
	mapStateToProps,
	mapDispatchToProps,
)(BookButtonCardClass);
export default withRouter(withCookies(BookButtonCard));
