import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getWebPathString } from 'Utils/urlUtils';
import { NoBookingsSvg } from 'Assets/svg/noBooking';
import Conditional from 'Components/common/conditional';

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
					<span>You have not made any reservations yet</span>
				</div>
			)}
			<Conditional if={!stateInfo}>
				<Link prefetch={false} href={exploreClickLink}>
					<a>
						<div className='explore-button'>
							<span>Explore new activites</span>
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
