import React from 'react';
import { withRouter } from 'next/router';

import { Banner, Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { formatTimeSuffix } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCancellationPolicyString } from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { INFORMATION_BANNER_TYPE } from 'Constants/constants';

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
	const intl = useIntlAdapter();
	const { cancellable } = cancellationPolicy ?? {};
	const bannerContent = getCancellationPolicyString({
		cancellationPolicy,
		ticketValidity,
		booking,
		isBookingFlow: true,
		intl,
	});

	if (!cancellable) return null;
	return (
		<Conditional if={type === INFORMATION_BANNER_TYPE.CANCELLATION_INFO}>
			<Box marginBottom={'space.32'}>
				<Banner
					variant='default'
					icon={false}
					content={
						<div className={'content'}>
							<LSpan className='block'>
								{/* @ts-ignore-next-line. To be fixed by the code owner */}
								{formatTimeSuffix(bannerContent)}
							</LSpan>
						</div>
					}
					size={PlatformUtils.isDesktop() ? 'large' : 'small'}
				/>
			</Box>
		</Conditional>
	);
};

export default withRouter(InformationalBanner);
