import React from 'react';
import Link from 'next/link';

import Conditional from 'Components/common/conditional';

import { NoBookingsSvg } from 'Assets/svg/noBooking';

import { getWebPathString } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

type Props = {
    currentCityCode?: string;
    stateInfo?: string;
};

const NoBookingsFound = ({ stateInfo, currentCityCode }: Props) => {
	const exploreClickLink = currentCityCode
		? `/cities/${getWebPathString(currentCityCode)}`
		: '/';

	return (
		<div className='no-bookings-wrapper'>
			<div className='no-bookings-found'>
				<NoBookingsSvg />
			</div>
			{stateInfo ? (
				<div className='normal-text'>
					<span>
						No {stateInfo?.toLowerCase()} reservations found
					</span>
				</div>
			) : (
				<div className='normal-text'>
					<span>{strings.PROFILE_PAGE.NO_RESERVATIONS}</span>
				</div>
			)}

			<Conditional if={!stateInfo}>
				<Link prefetch={false} href={exploreClickLink}>
					<a>
						<div className='explore-button'>
							<span>{strings.PROFILE_PAGE.EXPLORE_NEW}</span>
						</div>
					</a>
				</Link>
			</Conditional>
		</div>
	);
};

export default NoBookingsFound;
