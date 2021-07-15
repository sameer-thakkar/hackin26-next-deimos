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
import LSpan from 'Components/common/localizedTags/localizedSpan';

const InformationalBanner = ({
	selectedTourCancellationPolicy,
	type,
	booking,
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
	let symbolId = 'safety-icon';
	return (
		<Conditional if={type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO}>
			<div className={'cancellation-upto-banner-container'}>
				<div className='safety-icon-container'>
					<EmbedSvg
						className='safety-icon'
						path={SafetyIcon}
						symbolID={symbolId}
					/>
				</div>
				<div className={'content'}>
					<LSpan>{bannerContent}</LSpan>
				</div>
			</div>
		</Conditional>
	);
};

InformationalBanner.propTypes = {
	selectedTourCancellationPolicy: PropTypes.object,
	type: PropTypes.string,
	onOpenDiscountedFuturesModal: PropTypes.func,
	isSingleVariantDiscountedFuture: PropTypes.bool,
	product: PropTypes.object,
	isSingleTourDiscountedFuture: PropTypes.bool,
	booking: PropTypes.object,
};

const mapDispatchToProps = {
	onOpenDiscountedFuturesModal: openDiscountedFuturesModal,
};

export default withRouter(
	connect(null, mapDispatchToProps)(InformationalBanner),
);
