import React from 'react';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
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

type Props = {
    cancellationPolicy?: any;
    type?: string;
    booking?: any;
    ticketValidity?: any;
};

const InformationalBanner = ({ cancellationPolicy, type, ticketValidity, booking, }: Props) => {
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
