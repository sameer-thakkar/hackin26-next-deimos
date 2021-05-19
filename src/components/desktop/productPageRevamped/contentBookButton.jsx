import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const BookNowButton = styled.div`
	text-align: center;
	color: ${colors.WHITE};
	margin-top: 1.6em;
	height: 5em;
	line-height: 5.5em;
	pointer-events: all;
	background: ${colors.PINK};
	border-radius: 0.4em;

	.book-now-btn-text {
		font-family: ${fonts.HALYARD_DISPLAY};
		font-size: 1.6em;
		line-height: 1em;
		font-weight: 500;
	}

	${props =>
		props.isProductAvailable
			? `cursor: pointer;`
			: `
        background: ${colors.GREY['9A']};
		pointer-events: none;
		&:hover {
			cursor: default;
		}`}
`;

const ContentBookButton = ({
	product,
	pricing,
	booking,
	openDateCalendar,
	lang,
}) => {
	const onClick = () => {
		goToNextStage();
	};

	const isProductAvailable = () => {
		const { listingPrice } = product;
		return Boolean(listingPrice);
	};

	const goToNextStage = () => {
		const id = product.get('id');
		const { selectedDate } = booking;
		if (pricing) {
			if (selectedDate) {
				routeToBookingFlow(
					id,
					pricing,
					booking,
					{
						lang,
					},
					true,
				);
			} else {
				openDateCalendar();
			}
		}
	};

	return (
		<BookNowButton
			isProductAvailable={isProductAvailable()}
			onClick={isProductAvailable() ? onClick : null}
		>
			<LSpan className='book-now-btn-text'>
				{isProductAvailable()
					? strings.CBB_BOOK_NOW
					: strings.CMN_UNAVAILABLE}
			</LSpan>
		</BookNowButton>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { id, lang } = ownProps.router.query;
	return {
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		lang,
	};
};

ContentBookButton.propTypes = {
	product: PropTypes.object.isRequired,
	pricing: PropTypes.object,
	booking: PropTypes.object.isRequired,
	openDateCalendar: PropTypes.func.isRequired,
};

export default withRouter(connect(mapStateToProps)(ContentBookButton));
