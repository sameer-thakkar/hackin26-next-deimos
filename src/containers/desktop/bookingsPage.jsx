import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS } from 'immutable';
import Router, { withRouter } from 'next/router';
import { getCitiesMap, getOrderList } from 'Utils/stateUtils';
import { PROFILE_PAGE_TAB, RESERVATION_TYPE } from 'Constants/constants';
import OrderCard from 'Components/desktop/orderCard';
import NoBookingsFound from 'Components/common/noBookingsFound';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { fetchOrderList } from 'Thunks/order';
import { getSortedOrderList } from 'Utils/orderUtils';

const BookingsPageElements = ({
	orderList,
	currentCityCode,
	getOrderList,
	router,
	citiesMap,
}) => {
	React.useEffect(() => {
		getOrderList();
	}, [getOrderList]);

	const activeTab =
		RESERVATION_TYPE[router.query?.tab] || RESERVATION_TYPE.UPCOMING;
	const totalOrders = orderList?.get('total') || 0;

	const onClickOpenCard = itineraryId => {
		const {
			query: { lang },
		} = router;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${activeTab}&itineraryId=${itineraryId}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${activeTab}&itineraryId=${itineraryId}`,
			{
				shallow: true,
			},
		);
		window?.setTimeout(() => scrollToCard(itineraryId), 10);
	};

	const onClickCloseCard = itineraryId => {
		const {
			query: { lang },
		} = router;
		Router.replace(
			`${
				lang ? '/[lang]' : ''
			}/profile/[profileTypePage]?tab=${activeTab}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${activeTab}`,
			{
				shallow: true,
			},
		);
		window?.setTimeout(() => scrollToCard(itineraryId), 100);
	};

	const getLoadingState = () => (
		<div className='no-results'>
			<span>Loading data ...</span>
		</div>
	);

	const getEmptyState = stateInfo => (
		<NoBookingsFound
			stateInfo={stateInfo}
			currentCityCode={currentCityCode}
		/>
	);

	const getOrderListSection = () => {
		if (!orderList) {
			return (
				<div className='loading-results'>
					<span>
						Loading {activeTab?.toLowerCase() || ''} reservations
						...
					</span>
				</div>
			);
		}

		const items = getSortedOrderList(orderList, activeTab);

		return items?.size > 0
			? items.map(item => {
					const itineraryId = item?.get('id');
					const id = item?.get('productId');

					if (!itineraryId) return null;

					const openCard = router.query?.itineraryId || -1;

					return (
						<OrderCard
							id={id}
							itineraryId={itineraryId}
							key={itineraryId}
							orderCard={item}
							isOpen={String(itineraryId) === openCard}
							isAnyOtherCardOpen={openCard !== -1}
							onClickOpen={() => onClickOpenCard(itineraryId)}
							onClickClose={() => onClickCloseCard(itineraryId)}
							citiesMap={citiesMap}
						/>
					);
			  })
			: getEmptyState(activeTab);
	};

	const upcomingTabClicked = () => {
		const {
			query: { lang },
		} = router;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				RESERVATION_TYPE.UPCOMING
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${RESERVATION_TYPE.UPCOMING}`,
			{
				shallow: true,
			},
		);
	};

	const previousTabClicked = () => {
		const {
			query: { lang },
		} = router;
		Router.replace(
			`${lang ? '/[lang]' : ''}/profile/[profileTypePage]?tab=${
				RESERVATION_TYPE.PREVIOUS
			}`,
			`${lang ? `/${lang}` : ''}/profile/${
				PROFILE_PAGE_TAB.BOOKING
			}?tab=${RESERVATION_TYPE.PREVIOUS}`,
			{
				shallow: true,
			},
		);
	};

	const scrollToCard = itineraryId => {
		const domElement = document?.querySelector(
			`#itinerary-id-${itineraryId}`,
		);
		domElement?.scrollIntoView({ behavior: 'smooth' });
	};

	return (
		<div>
			{orderList ? (
				<div className='desktop-bookings-page-wrapper'>
					<div className='bookings-header-wrapper'>
						<Conditional if={totalOrders > 0}>
							<div className='left-tabs'>
								<div
									onClick={() => upcomingTabClicked()}
									className={
										activeTab === RESERVATION_TYPE.UPCOMING
											? 'one-tab active'
											: 'one-tab'
									}
								>
									<span>
										{strings.UPP_TABS.UPCOMING_RESERVATIONS}
									</span>
								</div>
								<div className='divider' />
								<div
									onClick={() => previousTabClicked()}
									className={
										activeTab === RESERVATION_TYPE.PREVIOUS
											? 'one-tab active'
											: 'one-tab'
									}
								>
									<span>
										{strings.UPP_TABS.PREV_RESERVATIONS}
									</span>
								</div>
							</div>
						</Conditional>
					</div>
					{totalOrders > 0 ? (
						<div className='bookings-content-wrapper'>
							{getOrderListSection()}
						</div>
					) : (
						getEmptyState()
					)}
				</div>
			) : (
				getLoadingState()
			)}
		</div>
	);
};

BookingsPageElements.propTypes = {
	orderList: PropTypes.object,
	currentCityCode: PropTypes.string,
	citiesMap: PropTypes.object,
	getOrderList: PropTypes.func.isRequired,
};

const mapStateToProps = state => ({
	orderList: getOrderList(state),
	citiesMap: getCitiesMap(state),
});

const mapDispatchToProps = {
	getOrderList: fetchOrderList,
};

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = withRouter(connectBookingsPage(BookingsPageElements));

export default BookingsPage;
