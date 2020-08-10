import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import { List } from 'immutable';
import {
	getOrdersList,
	getIsFetchingOrdersList,
	getPrevPage,
	getCitiesMap,
} from 'Utils/stateUtils';
import { PAGE_TYPE, PROFILE_PAGE_TAB } from 'Constants/constants';
import { changePage } from 'Actions/page';
import OrderCard from 'Components/desktop/orderCard';
import EmbedSVG from 'Components/common/embedSVG';
import NoBookingsFound from 'Components/common/noBookingsFound';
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
		currentCityCode: PropTypes.string,
		citiesMap: PropTypes.object,
	};

	componentDidMount() {
		this.props.onMountDispatch();
	}

	onClickOpenCard = orderId => {
		const {
			router: {
				query: { lang },
			},
		} = this.props;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}&orderId=${orderId}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}&orderId=${orderId}`,
			{
				shallow: true,
			},
		);
		window.setTimeout(() => this.scrollToCard(orderId), 10);
	};

	onClickCloseCard = orderId => {
		const {
			router: {
				query: { lang },
			},
		} = this.props;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}`,
			{
				shallow: true,
			},
		);
		window.setTimeout(() => this.scrollToCard(orderId), 10);
	};

	getLoadingState = () => (
		<div className='no-results'>
			<span>Loading data ...</span>
		</div>
	);

	// stateInfo = upcoming, previous or undefined, if undefined it means 0 bookings altogether, if specified it means 0 bookings in that section.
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
		const {
			orderStatus,
			isFetchingOrderStatus,
			citiesMap,
			location,
			router,
		} = this.props;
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
							isAnyOtherCardOpen={openCard !== -1}
							onClickOpen={() => this.onClickOpenCard(orderId)}
							onClickClose={() => this.onClickCloseCard(orderId)}
							citiesMap={citiesMap}
						/>
					);
			  })
			: this.getEmptyState(activeTab);
	};

	getActiveTab = () =>
		CARD_TYPES[this.props.router.query.tab] || CARD_TYPES.UPCOMING;

	getOpenCard = () => this.props.router.query.orderId || -1;

	getTotalOrders = () => {
		const { orderStatus, isFetchingOrderStatus } = this.props;
		const loaded = !isFetchingOrderStatus && orderStatus;
		if (loaded) {
			return orderStatus.get('total');
		}
		return 0;
	};

	upcomingTabClicked = () => {
		const {
			router: {
				query: { lang },
			},
		} = this.props;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				CARD_TYPES.UPCOMING
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${CARD_TYPES.UPCOMING}`,
			{
				shallow: true,
			},
		);
	};

	previousTabClicked = () => {
		const {
			router: {
				query: { lang },
			},
		} = this.props;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				CARD_TYPES.PREVIOUS
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${CARD_TYPES.PREVIOUS}`,
			{
				shallow: true,
			},
		);
	};

	scrollToCard = orderId => {
		const domElement = document.querySelector(`#order-id-${orderId}`);
		domElement &&
			domElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
	};

	bookingPageSvg = require('Static/svg/desktop/booking-page.svg');

	render() {
		const { orderStatus, isFetchingOrderStatus } = this.props;
		const loaded = !isFetchingOrderStatus && orderStatus;
		const totalOrders = this.getTotalOrders();
		return (
			<div>
				{loaded ? (
					<div className='desktop-bookings-page-wrapper'>
						<div className='bookings-header-wrapper'>
							{totalOrders > 0 ? (
								<div className='left-tabs'>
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
										<span>
											{
												strings.UPP_TABS
													.UPCOMING_RESERVATIONS
											}
										</span>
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
										<span>
											{strings.UPP_TABS.PREV_RESERVATIONS}
										</span>
									</div>
								</div>
							) : null}
						</div>
						{totalOrders > 0 ? (
							<div className='bookings-content-wrapper'>
								{this.getBookingsListHTML()}
							</div>
						) : (
							this.getEmptyState()
						)}
					</div>
				) : (
					this.getLoadingState()
				)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	orderStatus: getOrdersList(state),
	isFetchingOrderStatus: getIsFetchingOrdersList(state),
	prevPage: getPrevPage(state),
	citiesMap: getCitiesMap(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.ORDER_STATUS));
	},
});

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = connectBookingsPage(BookingsPageElements);

export default withRouter(BookingsPage);
