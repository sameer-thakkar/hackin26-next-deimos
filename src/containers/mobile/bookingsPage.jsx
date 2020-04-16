import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';
import { PAGE_TYPES, PROFILE_PAGE_TAB } from 'Constants/constants';
import { changePage } from 'Actions/page';
import OrderCard from 'Components/mobile/orderCard';
import EmbedSVG from 'Components/core/common/embedSVG';
import NoBookingsFound from 'Components/common/noBookingsFound';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import BookingPageSvg from 'Static/svg/mobile/booking-page.svg';
import { fetchOrderStatus } from 'Thunks/order';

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
		this.props.onMountDispatch();
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.ORDER_STATUS_PAGE,
		});
	}

	onBackClick = () => {
		const {
			prevPage,
			params: { lang },
		} = this.props;
		if (prevPage) {
			Router.back();
		} else {
			Router.replace(
				`${lang ? '/[lang]' : ''}/profile`,
				`${lang ? `/${lang}` : ''}/profile`,
			);
		}
	};

	onClickOpenCard = orderId => {
		const { lang } = this.props.params;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}&orderId=${orderId}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}&orderId=${orderId}`,
		);
	};

	onClickCloseCard = () => {
		const { lang } = this.props.params;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}`,
		);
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
		<EmbedSVG path={BookingPageSvg} symbolID={svgId} />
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
		const { lang } = this.props.params;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				CARD_TYPES.UPCOMING
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${CARD_TYPES.UPCOMING}`,
		);
	};
	previousTabClicked = () => {
		const { lang } = this.props.params;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				CARD_TYPES.PREVIOUS
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${CARD_TYPES.PREVIOUS}`,
		);
	};

	hasSomeItemsInSection = () => {
		const items = this.getBookingsList();
		return items && items.size > 0;
	};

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

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = connectBookingsPage(BookingsPageElements);

export default BookingsPage;
