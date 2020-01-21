import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory } from 'react-router';
import { List } from 'immutable';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';
import { PAGE_TYPES } from 'Constants/constants';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import { changePage } from 'Actions/page';
import { fetchOrderStatus } from 'Thunks/orderStatus';
import OrderCard from 'Components/mobile/orderCard';
import EmbedSVG from 'Components/core/common/embedSVG';
import NoBookingsFound from 'Components/common/noBookingsFound';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const CARD_TYPES = {
	UPCOMING: 'UPCOMING',
	PREVIOUS: 'PREVIOUS',
};

class BookingsPageElements extends React.Component {
	static propTypes = {
		onMountDispatch: PropTypes.func,
		orderStatus: PropTypes.object,
		isFetchingOrderStatus: PropTypes.bool,
		prevPage: PropTypes.string,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
	};

	componentDidMount() {
		if (!EnvUtils.isServer()) this.props.onMountDispatch();
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.ORDER_STATUS_PAGE,
		});
	}

	onBackClick = () => {
		const { prevPage } = this.props;
		if (prevPage) {
			browserHistory.goBack();
		} else {
			browserHistory.push('/profile');
		}
	};

	onClickOpenCard = orderId => {
		browserHistory.replace(
			`/profile/bookings?tab=${this.getActiveTab()}&orderId=${orderId}`,
		);
	};

	onClickCloseCard = () => {
		browserHistory.replace(`/profile/bookings?tab=${this.getActiveTab()}`);
	};

	getTotalOrders = () => {
		const { orderStatus, isFetchingOrderStatus } = this.props;
		const loaded = !isFetchingOrderStatus && orderStatus;
		if (loaded) {
			return orderStatus.get('total');
		}
		return 0;
	};

	getEmptyState = stateInfo => (
		<NoBookingsFound
			stateInfo={stateInfo}
			currentCityCode={this.props.currentCityCode}
		/>
	);

	getBookingsList = () => {
		const { orderStatus, isFetchingOrderStatus } = this.props;
		const loaded = !isFetchingOrderStatus && orderStatus;
		if (!loaded) {
			return new List();
		}
		const list = orderStatus.has('items')
			? orderStatus.get('items').filter(item => {
					const elapsed = item.get('elapsed');
					return this.getActiveTab() === CARD_TYPES.UPCOMING
						? !elapsed
						: elapsed;
			  })
			: new List();
		const sortedList =
			list.size > 0 ? list.sortBy(item => item.get('time')) : new List();
		return sortedList.reverse();
	};

	getSymbolFromBookingPageSvg = svgId => (
		<EmbedSVG path={this.bookingPageSvg} symbolID={svgId} />
	);

	getBookingsListHTML = () => {
		const { orderStatus, isFetchingOrderStatus } = this.props;
		const loaded = !isFetchingOrderStatus && orderStatus;
		const activeTab = this.getActiveTab().toLowerCase() || null;
		if (!loaded) {
			return (
				<div className='loading-results'>
					<span>Loading {activeTab} reservations ...</span>
				</div>
			);
		}
		const items = this.getBookingsList();
		return items && items.size > 0
			? items.map(item => {
					const orderId = item.get('id');
					const openCard = this.getOpenCard();
					return (
						<OrderCard
							key={orderId}
							orderCard={item}
							isOpen={orderId.toString() === openCard}
							onClickOpen={this.onClickOpenCard}
							onClickClose={this.onClickCloseCard}
						/>
					);
			  })
			: this.getEmptyState(activeTab);
	};

	getActiveTab = () =>
		CARD_TYPES[this.props.location.query.tab] || CARD_TYPES.UPCOMING;

	getOpenCard = () => this.props.location.query.orderId || -1;

	upcomingTabClicked = () => {
		browserHistory.replace(`/profile/bookings?tab=${CARD_TYPES.UPCOMING}`);
	};
	previousTabClicked = () => {
		browserHistory.replace(`/profile/bookings?tab=${CARD_TYPES.PREVIOUS}`);
	};

	hasSomeItemsInSection = () => {
		const items = this.getBookingsList();
		return items && items.size > 0;
	};

	bookingPageSvg = require('../../../static/svg/mobile/booking-page.svg');

	render() {
		const totalOrders = this.getTotalOrders();
		return (
			<div className='bookings-page-wrapper'>
				<div className='bookings-header-wrapper'>
					<div className='bookings-header-content'>
						<div className='back-arrow' onClick={this.onBackClick}>
							<span>
								{this.getSymbolFromBookingPageSvg('left-arrow')}
							</span>
						</div>
						<div className='bookings-title-wrapper'>
							<div className='larger-title'>
								<LSpan>{strings.UPP_TABS.RESERVATIONS}</LSpan>
							</div>
							<div className='smaller-subtitle'>
								<LSpan>{strings.UPP_TABS.MANAGE}</LSpan>
							</div>
						</div>
						{totalOrders > 0 ? (
							<div className='bookings-subtitle-wrapper'>
								<div className='right-tabs'>
									<div
										onClick={() =>
											this.upcomingTabClicked()
										}
										className={
											this.getActiveTab() ===
											CARD_TYPES.UPCOMING
												? 'one-tab active'
												: 'one-tab'
										}
									>
										<LSpan>
											{strings.UPP_TABS.UPCOMING}
										</LSpan>
									</div>
									<div className='divider' />
									<div
										onClick={() =>
											this.previousTabClicked()
										}
										className={
											this.getActiveTab() ===
											CARD_TYPES.PREVIOUS
												? 'one-tab active'
												: 'one-tab'
										}
									>
										<LSpan>{strings.UPP_TABS.PREV}</LSpan>
									</div>
								</div>
							</div>
						) : null}
					</div>
				</div>
				{totalOrders > 0 ? (
					<div className='bookings-content-wrapper'>
						{this.hasSomeItemsInSection() ? (
							<div className='flyer-background'>
								{this.getSymbolFromBookingPageSvg(
									'ticket-illustration',
								)}
							</div>
						) : null}
						{this.getBookingsListHTML()}
					</div>
				) : (
					this.getEmptyState()
				)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	orderStatus: StateUtils.getOrdersList(state),
	isFetchingOrderStatus: StateUtils.getIsFetchingOrdersList(state),
	prevPage: StateUtils.getPrevPage(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.ORDER_STATUS_PAGE));
		dispatch(fetchOrderStatus());
	},
});

const getTitle = () => 'Headout: Bookings Page';
/* eslint-disable max-len */
const getMetaDescription = () =>
	'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
/* eslint-enable max-len */
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/bookings`;

const fetchData = ({ store }) =>
	Promise.all([store.dispatch(changePage(PAGE_TYPES.ORDER_STATUS_PAGE))]);

const connectBookingsPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const asBookingsServerPage = asMobileServerPage({
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	preRender: fetchData,
});

const BookingsPage = asBookingsServerPage(
	connectBookingsPage(BookingsPageElements),
);

export default BookingsPage;
