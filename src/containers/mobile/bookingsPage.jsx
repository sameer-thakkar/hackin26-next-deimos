import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getCurrentCityCode, getOrderList } from 'Utils/stateUtils';
import { PROFILE_PAGE_TAB, RESERVATION_TYPE } from 'Constants/constants';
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

		return items?.size > 0
			? items.map(item => {
					const itineraryId = item?.get('id');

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
		getSortedOrderList(this.props.orderList, this.getActiveTab())?.size > 0;

	render() {
		const { orderList } = this.props;
		const totalOrders = orderList?.get('total') || 0;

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
