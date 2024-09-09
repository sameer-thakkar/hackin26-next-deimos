import React from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCancellationPolicyString } from 'Utils/productUtils';

import { INFORMATION_BANNER_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
	grid-column-gap: 0.25rem;
	align-items: center;
	background-color: ${colors.GREY_DS.G8};
	color: ${colors.GREY_DS.G3};
	padding: 0.75rem;
	padding-right: 0.875rem;
	border-radius: 0.25rem;
	margin-bottom: 2.5rem;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

type Props = {
	cancellationPolicy?: any;
	type?: string;
	booking?: any;
	ticketValidity?: any;
};

const InformationalBanner = ({
	cancellationPolicy,
	type,
	ticketValidity,
	booking,
}: Props) => {
	const { cancellable } = cancellationPolicy ?? {};
	// @ts-expect-error TS(2345): Argument of type '{ cancellationPolicy: any; ticke... Remove this comment to see the full error message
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

// @ts-expect-error TS(2345): Argument of type '({ cancellationPolicy, type, tic... Remove this comment to see the full error message
export default withRouter(InformationalBanner);
