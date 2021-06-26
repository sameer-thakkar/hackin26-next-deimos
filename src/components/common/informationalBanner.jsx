import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { strings } from 'Constants/strings';
import EmbedSvg from './embedSVG';
import SafetyIcon from 'Static/svg/product-card.svg';
import { getDurationInHours } from 'Utils/dateUtils';
import { INFORMATION_BANNER_TYPE } from 'Constants/constants';
import Conditional from './conditional';
import { openDiscountedFuturesModal } from 'Actions/discountedFutures';
import { getCancellationDayAndTime } from 'Utils/dateUtils';
import { getTourRelatedExpiryDate } from 'Utils/productUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';

const InformationalBanner = ({
	selectedTourCancellationPolicy,
	type,
	onOpenDiscountedFuturesModal,
	isSingleTourDiscountedFuture,
	booking,
	product,
}) => {
	const { selectedDate, selectedTime } = booking;
	if (
		!selectedTourCancellationPolicy &&
		type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO
	) {
		return null;
	}
	let durationInHours;
	if (selectedTourCancellationPolicy) {
		const { cancellableUpTo, cancellable } = selectedTourCancellationPolicy;
		if (
			!cancellable &&
			type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO
		) {
			return null;
		}
		durationInHours =
			cancellableUpTo !== null
				? getDurationInHours(cancellableUpTo)
				: undefined;
	}
	let cancellationTypeContent = null;
	if (durationInHours !== undefined) {
		let cancellationDateTime = getCancellationDayAndTime({
			selectedDate,
			selectedTime,
			durationInHours,
		});
		if (!cancellationDateTime) {
			return null;
		} else {
			const { date, time, year, month } = cancellationDateTime;
			cancellationTypeContent =
				durationInHours === 0
					? strings.FREE_CANCELLATION_BANNER.CANCELLATION_ANYTIME
					: strings.formatString(
							strings.FREE_CANCELLATION_BANNER
								.CANCELLATION_UNTIL_X_DATE_Y_TIME,
							time,
							date,
							month,
							year,
					  );
		}
	}
	let bannerContent = cancellationTypeContent;
	switch (type) {
		case INFORMATION_BANNER_TYPE.GIFT_CREDITS:
			bannerContent = strings.GIFT_CREDIT_SECTION.BANNER_CONTENT;
			break;

		case INFORMATION_BANNER_TYPE.SELF_CREDITS:
			bannerContent = strings.SELF_CREDIT_SECTION.BANNER_CONTENT;
			break;

		case INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES:
			bannerContent = strings.DISCOUNTED_FUTURE.BANNER.TEXT;
			break;
		case INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES_CONFIRMATION:
			bannerContent = strings.DISCOUNTED_FUTURE.CONFIRMATION_PAGE.BANNER;
			break;
		default:
			bannerContent = cancellationTypeContent;
			break;
	}
	const isDiscountedFuturesProduct =
		type === INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES;
	const isDiscountedFuturesConfirmation =
		type === INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES_CONFIRMATION;
	let symbolId = 'safety-icon';
	if (isDiscountedFuturesProduct) {
		symbolId = 'info-icon';
	} else if (isDiscountedFuturesConfirmation) {
		symbolId = 'message-icon';
	}
	return (
		<Conditional
			if={
				type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO ||
				isDiscountedFuturesProduct ||
				isDiscountedFuturesConfirmation
			}
		>
			<div
				className={`cancellation-upto-banner-container ${
					isDiscountedFuturesProduct ? 'discounted-futures' : ''
				}  
				${isSingleTourDiscountedFuture ? 'shift-down' : ''}
				${isDiscountedFuturesConfirmation ? 'discounted-futures-confirmation' : ''}`}
			>
				<Conditional if={!isDiscountedFuturesProduct}>
					<div className='safety-icon-container'>
						<EmbedSvg
							className='safety-icon'
							path={SafetyIcon}
							symbolID={symbolId}
						/>
					</div>
				</Conditional>
				<div
					className={`content ${
						isDiscountedFuturesProduct ? 'discounted-futures' : ''
					} ${
						isDiscountedFuturesConfirmation
							? 'discounted-futures-confirmation'
							: ''
					}`}
				>
					<LSpan>{bannerContent}</LSpan>
					<Conditional if={isDiscountedFuturesConfirmation}>
						<br />
						<p className='expiry-date'>
							{strings.formatString(
								strings.DISCOUNTED_FUTURE.CONFIRMATION_PAGE
									.VISIT,
								getTourRelatedExpiryDate({
									product,
									booking,
								}),
							)}
						</p>
					</Conditional>
				</div>
				<Conditional if={isDiscountedFuturesProduct}>
					<div
						className={`content ${
							isDiscountedFuturesProduct
								? 'discounted-futures text-decoration'
								: ''
						}`}
						onClick={onOpenDiscountedFuturesModal}
					>
						{strings.DISCOUNTED_FUTURE.BANNER.CTA}
					</div>
				</Conditional>
			</div>
		</Conditional>
	);
};

InformationalBanner.propTypes = {
	selectedTourCancellationPolicy: PropTypes.object,
	type: PropTypes.string,
	onOpenDiscountedFuturesModal: PropTypes.func,
	isSingleTourDiscountedFuture: PropTypes.bool,
	product: PropTypes.object.isRequired,
	booking: PropTypes.object,
};

const mapDispatchToProps = {
	onOpenDiscountedFuturesModal: openDiscountedFuturesModal,
};

export default withRouter(
	connect(null, mapDispatchToProps)(InformationalBanner),
);
