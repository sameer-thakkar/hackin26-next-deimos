import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { setBookingDate } from 'Actions/booking';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import ContentBookButton from 'Components/desktop/contentBookButton';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import { DISNEY_SHOWS_PRODUCT_IDS } from 'Constants/constants';
import DualMonthCalendar from './dualMonthBookingCalendar';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';
import Conditional from 'Components/core/common/conditional';
import { CashbackBlock } from 'Components/common/cashbackBlock';
import ProductPageSvg from '../../../static/svg/product-page';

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
		return (
			<DualMonthCalendar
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

	cashWings = <EmbedSvg path={ProductPageSvg} symbolID='cash-wings' />;

	currencyTease = (
		<EmbedSvg path={ProductPageSvg} symbolID='currency-tease' />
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
		const { listingPrice, id } = product;
		const isInventoryAvailable = !!listingPrice;
		return (
			<div>
				<div className='product-main-book-now-card'>
					<div className='content-wrapper'>
						<div className='booker-bottom-wrapper'>
							<CashbackBlock
								product={product}
								cookies={cookies}
								host={host}
								user={user}
							/>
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
	booking: StateUtils.getBooking(state, ownProps.params.id),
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
