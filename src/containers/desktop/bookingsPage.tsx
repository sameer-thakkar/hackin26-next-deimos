import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import NoBookingsFound from 'Components/common/noBookingsFound';
import OrderCard from 'Components/desktop/orderCard';

import { getSortedOrderList } from 'Utils/orderUtils';
import { getCitiesMap, getOrderList } from 'Utils/stateUtils';

import { fetchOrderList } from 'Thunks/order';

import { PROFILE_PAGE_TAB, RESERVATION_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type BookingsPageElementsProps = {
	orderList?: any;
	currentCityCode?: string;
	citiesMap?: any;
	getOrderList: (...args: any[]) => any;
	router?: any;
};

const BookingsPageElements = ({
	orderList,
	currentCityCode,
	getOrderList,
	router,
	citiesMap,
}: BookingsPageElementsProps) => {
	React.useEffect(() => {
		getOrderList();
	}, [getOrderList]);

	const activeTab =
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		RESERVATION_TYPE[router.query?.tab] || RESERVATION_TYPE.UPCOMING;
	const totalOrders = orderList?.total || 0;

	const onClickOpenCard = (itineraryId: any) => {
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

	const onClickCloseCard = (itineraryId: any) => {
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

	const getEmptyState = (stateInfo: any) => (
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

		return items?.length > 0
			? items.map(item => {
					const itineraryId = item?.id;
					const id = item?.productId;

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

	const scrollToCard = (itineraryId: any) => {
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
						// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
						getEmptyState()
					)}
				</div>
			) : (
				getLoadingState()
			)}
		</div>
	);
};

const mapStateToProps = (state: any) => ({
	orderList: getOrderList(state),
	citiesMap: getCitiesMap(state),
});

const mapDispatchToProps = {
	getOrderList: fetchOrderList,
};

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = withRouter(connectBookingsPage(BookingsPageElements));

export default BookingsPage;
