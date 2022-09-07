import React from 'react';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import { getPriceProfile } from 'Utils/bookingUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { isServer } from 'Utils/envUtils';
import { setBookingTourId, setBookingVariantId } from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import { trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getBookingFlowRoute,
	getBookingFlowUrl,
	resetBookingFlow,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { RightArrowSvg } from 'Assets/svg/product';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { MWEB_DRAWER_TYPES } from 'Constants/constants';

const SVGSelectPaxScreenContainer = styled.div`
	.slideup-popup-content-wrapper {
		border-radius: 2rem 2rem 0 0;
	}

	.select-screen-popup-header {
		padding: 2.4rem 2.4rem 2.2rem;
		flex-direction: row-reverse;
		justify-content: space-between;

		.popup-header-text {
			flex-grow: unset;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	.mobile-person-selection {
		.person-profile {
			margin: 1rem 0 0.6rem;
			width: 100%;
		}

		.total-price-wrapper {
			margin-top: 0;
			border-top: none;
			padding: 1rem 0 1.6rem;
			display: flex;
			align-items: center;

			.price-label {
				font-size: 1.8rem;
				line-height: 2.4rem;
			}
		}
	}

	.instructions-banner {
		margin: 0 0 1.4rem;
	}
`;

class SvgSelectPaxScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		params: PropTypes.object,
		location: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onPaxSelectionClose: PropTypes.func,
		fetchBreakup: PropTypes.func,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		profileType: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		inventoryStructure: PropTypes.string.isRequired,
		availabilities: PropTypes.object.isRequired,
		setBookingTour: PropTypes.func.isRequired,
		groupSize: PropTypes.number,
	};

	componentDidMount() {
		if (isServer()) {
			return;
		}
		const {
			id,
			booking,
			pricing,
			params,
			fetchBreakup,
			onFetchCheckoutMetadata,
		} = this.props;
		const lang = params && params.lang;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			resetBookingFlow({ id, lang, pricing });
		}
		this.sendAnalyticsEvent();
		fetchBreakup({ id, booking, pricing });
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params: { lang },
			selectedDate,
			onPaxSelectionClose,
			selectedTime,
			booking: { instantCheckout },
			pricing,
			mbName,
		} = this.props;
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});
		if (instantCheckout) {
			Router.back();
		}
		onPaxSelectionClose(id);
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
	};

	sendAnalyticsEvent = () => {
		const { id, booking, pricing, mbName } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;

		trackMwebDrawer({
			isOpen: true,
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': BOOKING_FLOW_TYPE.SVG,
		});
	};

	render() {
		const {
			id,
			selectedTourId,
			selectedVariantId,
			profileType,
			params: { lang },
			selectedTime,
			selectedDate,
			selectionMap,
			groupSize,
			instantCheckout,
			product,
			pricing,
			booking,
			host,
			checkoutMetadata,
		} = this.props;
		const { name: headerTitle } = product;
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const hasPaxSelectionInfo = !!paxSelectionInfo;

		return (
			<SVGSelectPaxScreenContainer className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					isFullWidthSlider={instantCheckout}
					headerPaddingBottom={hasPaxSelectionInfo ? 1.6 : 2.4}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								className='booking-flow-header'
								icon={<RightArrowSvg />}
							>
								<BookingFlowHeader
									title={headerTitle}
									stage={stage}
									pricing={pricing}
									booking={booking}
									host={host}
								/>
							</CustomHeader>
						</>
					</Conditional>
					<Conditional if={hasPaxSelectionInfo}>
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					</Conditional>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection />
					) : (
						<GroupSelection />
					)}
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedTourId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					instantCheckout={instantCheckout}
					drawerType={MWEB_DRAWER_TYPES.SEATS_DRAWER}
				/>
			</SVGSelectPaxScreenContainer>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const params = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const id = params.id;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { inventoryStructure, availabilities } = getPricing(state, id);
	const {
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectedDate,
		selectionMap,
		groupSize,
		instantCheckout,
	} = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;
	const host = getHost(state);
	const breakup = getBreakup(state, id);
	const { name } = getDomainConfig(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });

	return {
		id,
		params,
		location,
		product,
		pricing,
		booking,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectionMap,
		groupSize,
		inventoryStructure,
		availabilities,
		profileType,
		selectedDate,
		instantCheckout,
		host,
		breakup,
		mbName: name,
		checkoutMetadata,
	};
};

const mapDispatchToProps = dispatch => ({
	onPaxSelectionClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
	},
	setBookingTour(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	fetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

const SelectPaxPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SvgSelectPaxScreen),
);

export default SelectPaxPage;
