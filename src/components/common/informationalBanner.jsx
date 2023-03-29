import React from 'react';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCancellationPolicyString } from 'Utils/productUtils';

import { INFORMATION_BANNER_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const InformationalBanner = ({
	cancellationPolicy,
	type,
	ticketValidity,
	booking,
}) => {
	const { cancellable } = cancellationPolicy ?? {};
	const bannerContent = getCancellationPolicyString({
		cancellationPolicy,
		ticketValidity,
		booking,
		isBookingFlow: true,
	});

	if (!cancellable) return null;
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
	cancellationPolicy: PropTypes.object,
	type: PropTypes.string,
	booking: PropTypes.object,
	ticketValidity: PropTypes.object,
};

export default withRouter(InformationalBanner);
