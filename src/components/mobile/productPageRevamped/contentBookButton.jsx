import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import withAmp from 'HOC/withAmp';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const BookNowButton = styled.div`
	background: ${colors.PINK};
	box-shadow: 0px 8px 15px rgba(236, 25, 67, 0.3);
	border-radius: 0.4em;
	text-align: center;
	color: ${colors.WHITE};
	height: 4.4em;
	pointer-events: none;
	display: flex;
	justify-content: center;
	align-items: center;

	${props =>
		!props.isAvailable &&
		`
        background-color: ${colors.GREY['9A']};
		box-shadow: unset;
		background-image: none;
		pointer-events: none;
        `}

	.btn-text {
		font-family: ${fonts.HALYARD_DISPLAY};
		letter-spacing: 0.06rem;
		font-size: 1.6em;
		font-weight: 500;
	}
`;

class ContentBookButtonElements extends React.Component {
	displayName = 'ContentBookButton';

	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		handleNextStepModalClick: PropTypes.func,
		amp: PropTypes.bool,
	};

	isProductAvailable = () => {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	};

	handleCTAClick = () => {
		const isProductAvailable = this.isProductAvailable();
		if (isProductAvailable) {
			this.routeToBookingFlow();
		}
	};

	routeToBookingFlow = () => {
		const {
			product: { id },
			params: { lang },
		} = this.props;
		const { protocol, hostname } = window.location;
		window.location = `${protocol}//${hostname}${getBookingFlowUrl({
			id,
			lang,
		})}`;
	};

	render() {
		const {
			product: { id },
			params: { lang },
			amp,
		} = this.props;
		const isProductAvailable = this.isProductAvailable();
		const ctaText = strings.CBB_BOOK_NOW;

		const bookingFlowAmpUrl = `${getBookingFlowUrl({
			id,
			lang,
		})}`;

		return isProductAvailable ? (
			<div className='block' onClick={amp ? null : this.handleCTAClick}>
				<a
					className='block'
					target={amp ? null : '_blank'}
					onClick={amp ? null : this.handleCTAClick}
					href={amp ? bookingFlowAmpUrl : null}
				>
					<BookNowButton isAvailable>
						<LSpan className='btn-text'>{ctaText}</LSpan>
					</BookNowButton>
				</a>
			</div>
		) : (
			<div className='block'>
				<BookNowButton isAvailable={false}>
					<LSpan className='btn-text'>
						{strings.CMN_UNAVAILABLE}
					</LSpan>
				</BookNowButton>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.router.query.id;
	return {
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		location: ownProps.router,
		params: ownProps.router.query,
	};
};

const ContentBookButton = withAmp(
	withRouter(connect(mapStateToProps)(ContentBookButtonElements)),
);

export default ContentBookButton;
