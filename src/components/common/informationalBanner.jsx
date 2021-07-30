import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { getFontDetailsByLabel } from '@headout/aer';
import { strings } from 'Constants/strings';
import { getDurationInHours } from 'Utils/dateUtils';
import { INFORMATION_BANNER_TYPE } from 'Constants/constants';
import Conditional from './conditional';
import { openDiscountedFuturesModal } from 'Actions/discountedFutures';
import { getCancellationDayAndTime } from 'Utils/dateUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getCancellationPolicy } from 'Utils/tourUtils';

const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
	grid-column-gap: 0.4rem;
	align-items: center;
	background-color: ${colors.GREY_DS.G8};
	color: ${colors.GREY_DS.G3};
	padding: 1.2rem;
	padding-right: 1.4rem;
	border-radius: 0.4rem;
	margin-bottom: 4rem;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
`;

const InformationalBanner = ({
	selectedTourCancellationPolicy,
	type,
	booking,
}) => {
	const { selectedDate, selectedTime } = booking;
	const bannerContent = getCancellationPolicy({
		selectedDate,
		selectedTime,
		selectedTourCancellationPolicy,
		type,
	});
	if (!bannerContent) return null;

	return (
		<Conditional if={type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO}>
			<InfoBanner>
				<div className={'content'}>
					<LSpan className='block'>{bannerContent}</LSpan>
				</div>
			</InfoBanner>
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
