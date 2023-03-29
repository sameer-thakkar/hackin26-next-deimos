import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

import Conditional from 'Components/common/conditional';

import { NoBookingsSvg } from 'Assets/svg/noBooking';

import { getWebPathString } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

const NoBookingsFound = ({ stateInfo, currentCityCode }) => {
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

NoBookingsFound.propTypes = {
	currentCityCode: PropTypes.string,
	stateInfo: PropTypes.string,
};

export default NoBookingsFound;
