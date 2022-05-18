import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getCurrentCityCode, getOrderList } from 'Utils/stateUtils';
import {
	PROFILE_PAGE_TAB,
	RESERVATION_TYPE,
	SCROLL_DIRECTION,
} from 'Constants/constants';
import OrderCard from 'Components/mobile/orderCard';
import NoBookingsFound from 'Components/common/noBookingsFound';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { fetchOrderList } from 'Thunks/order';
import {
	LeftArrowSvg,
	TicketIllustrationSvg,
} from 'Assets/svg/mobile/bookingPage';
import { getSortedOrderList } from 'Utils/orderUtils';
import Conditional from 'Components/common/conditional';
import { MyBookingsNavbar, MyBookingsScreen } from '@headout/aqua';

class BookingsPageElements extends React.Component {
	static propTypes = {
		getOrderList: PropTypes.func.isRequired,
		orderList: PropTypes.object,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
	};

	componentDidMount() {
		this.props.getOrderList();

		// Hide the main header on scroll
		const doc = document.documentElement;

		let prevScroll = window.scrollY || doc.scrollTop,
			curScroll,
			direction = SCROLL_DIRECTION.INITIAL,
			prevDirection = SCROLL_DIRECTION.INITIAL;

		const header = document.querySelector('.mobile-header');
		const profileBackHeader = document.querySelector(
			'.profile-back-header',
		);

		// Find direction of scroll
		const checkScroll = () => {
			curScroll = window.scrollY || doc.scrollTop;
			if (curScroll > prevScroll) {
				// Scrolled up
				direction = SCROLL_DIRECTION.DOWN;
			} else if (curScroll < prevScroll) {
				// Scrolled down
				direction = SCROLL_DIRECTION.UP;
			}

			if (direction !== prevDirection) {
				toggleHeader(direction, curScroll);
			}

			prevScroll = curScroll;
		};

		const toggleHeader = (direction, curScroll) => {
			if (header && profileBackHeader) {
				if (direction === SCROLL_DIRECTION.DOWN && curScroll > 90) {
					header.style.opacity = '0';
					profileBackHeader.style.top = '0';
					prevDirection = direction;
				} else if (direction === SCROLL_DIRECTION.UP) {
					header.style.opacity = '1';
					profileBackHeader.style.top = '5.6rem';
					prevDirection = direction;
				}
			}
		};

		window.addEventListener('scroll', checkScroll);
	}

	onBackClick = () => {
		const {
			params: { lang },
		} = this.props;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile`,
			`${lang ? `/${lang}` : ''}/profile`,
		);
	};

	onClickOpenCard = itineraryId => {
		const {
			params: { lang },
		} = this.props;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}&itineraryId=${itineraryId}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}&itineraryId=${itineraryId}`,
		);
	};

	onClickCloseCard = () => {
		const {
			params: { lang },
		} = this.props;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${this.getActiveTab()}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${this.getActiveTab()}`,
		);
	};

	getEmptyState = stateInfo => (
		<NoBookingsFound
			stateInfo={stateInfo}
			currentCityCode={this.props.currentCityCode}
		/>
	);

	getOrderListSection = () => {
		const { orderList } = this.props;
		const activeTab = this.getActiveTab()?.toLowerCase() || null;

		if (!orderList) {
			return (
				<div className='loading-results'>
					<span>Loading {activeTab} reservations ...</span>
				</div>
			);
		}

		const items = getSortedOrderList(orderList, this.getActiveTab());

		return items?.length > 0
			? items.map(item => {
					const itineraryId = item?.id;

					if (!itineraryId) return null;

					const openCard = this.getOpenCard();

					return (
						<OrderCard
							key={itineraryId}
							itineraryId={itineraryId}
							orderCard={item}
							isOpen={String(itineraryId) === openCard}
							onClickOpen={() =>
								this.onClickOpenCard(itineraryId)
							}
							onClickClose={this.onClickCloseCard}
						/>
					);
			  })
			: this.getEmptyState(activeTab);
	};

	getActiveTab = () =>
		RESERVATION_TYPE[this.props.location.query.tab] ||
		RESERVATION_TYPE.UPCOMING;

	getOpenCard = () => this.props.location.query.itineraryId || -1;

	upcomingTabClicked = () => {
		const {
			params: { lang },
		} = this.props;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				RESERVATION_TYPE.UPCOMING
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${RESERVATION_TYPE.UPCOMING}`,
		);
	};

	previousTabClicked = () => {
		const {
			params: { lang },
		} = this.props;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				RESERVATION_TYPE.PREVIOUS
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${RESERVATION_TYPE.PREVIOUS}`,
		);
	};

	hasOrders = () =>
		getSortedOrderList(this.props.orderList, this.getActiveTab())?.length >
		0;

	styles = {
		navbarContainer: {
			position: 'fixed',
			top: '5.6rem',
			left: 0,
			right: 0,
			zIndex: 100,
		},
		myBookingsScreenContainer: {
			marginTop: '5.6rem',
		},
	};

	render() {
		const { orderList, params } = this.props;
		const totalOrders = orderList?.total || 0;

		if (!params.itineraryId)
			return (
				<>
					<div
						className='profile-back-header'
						style={this.styles.navbarContainer}
					>
						<MyBookingsNavbar />
					</div>
					<div style={this.styles.myBookingsScreenContainer}>
						<MyBookingsScreen />
					</div>
				</>
			);

		return (
			<div className='bookings-page-wrapper'>
				<div className='bookings-header-wrapper'>
					<div className='bookings-header-content'>
						<div className='back-arrow' onClick={this.onBackClick}>
							<span>
								<LeftArrowSvg />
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
								<div
									className={`right-tabs ${
										totalOrders === 0 ? 'center' : ''
									}`}
								>
									<div
										onClick={() =>
											this.upcomingTabClicked()
										}
										className={
											this.getActiveTab() ===
											RESERVATION_TYPE.UPCOMING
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
											RESERVATION_TYPE.PREVIOUS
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
						<Conditional if={this.hasOrders()}>
							<div className='flyer-background'>
								<TicketIllustrationSvg />
							</div>
						</Conditional>
						{this.getOrderListSection()}
					</div>
				) : (
					this.getEmptyState()
				)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	orderList: getOrderList(state),
	currentCityCode: getCurrentCityCode(state),
});

const mapDispatchToProps = {
	getOrderList: fetchOrderList,
};

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = connectBookingsPage(BookingsPageElements);

export default BookingsPage;
