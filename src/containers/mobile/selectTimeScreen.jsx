import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import {
	bookingFlowReplace,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import TimeList from './timeList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SelectTimeScreenContainer = styled.div`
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

	.time-list {
		padding-bottom: 4rem;
	}

	.time-list-item-container {
		padding: 0 0 2rem;
		min-height: unset;
		margin: 1rem 2.4rem 1.6rem;
		border-bottom: 1px dashed ${colors.GREY_DS.G6};
	}

	.time-list-item-container :last-child {
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}

	.time-availability .time {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	}

	.final-price {
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
	}

	.tour-details-wrapper > div {
		margin: 0.4rem 0 0;
	}
`;

class SelectTimeScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string,
		params: PropTypes.object,
		location: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onTimeListClose: PropTypes.func,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		selectedTime: PropTypes.string,
	};

	componentDidMount() {
		const {
			id,
			booking: { selectedDate, selectedTourId },
			params: { lang },
		} = this.props;
		if (!selectedDate || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
	}

	onTimeListClose = () => {
		const {
			id,
			params: { lang },
			onTimeListClose,
			selectedDate,
		} = this.props;
		onTimeListClose(id);
		const stage = BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
		});
	};

	render() {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			params: { lang },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
		return (
			<SelectTimeScreenContainer className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={selectedTourId !== null}
					heading={strings.VP_YOUR_STARTING_TIME}
					onClose={this.onTimeListClose}
				>
					<TimeList id={id} tourId={selectedTourId} />
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedTourId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
				/>
			</SelectTimeScreenContainer>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
	} = getBooking(state, id);
	return {
		id,
		params: query,
		location,
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
});

const SelectTimePage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectTimeScreen),
);

export default SelectTimePage;
