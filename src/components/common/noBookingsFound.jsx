import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getWebPathString } from 'Utils/urlUtils';
import { NoBookingsSvg } from 'Assets/svg/noBooking';

class NoBookingsFound extends React.Component {
	static propTypes = {
		currentCityCode: PropTypes.string,
		stateInfo: PropTypes.string,
	};

	constructor(props) {
		super(props);
	}

	onExploreClickLink = () => {
		if (this.props.currentCityCode) {
			return `/cities/${getWebPathString(this.props.currentCityCode)}`;
		}
		return '/';
	};

	getNoBookingsSvg() {
		return <NoBookingsSvg />;
	}

	render() {
		const { stateInfo } = this.props;
		return (
			<div className='no-bookings-wrapper'>
				<div className='no-bookings-found'>
					{this.getNoBookingsSvg()}
				</div>
				{stateInfo ? (
					<div className='normal-text'>
						<span>No {stateInfo} reservations found</span>
					</div>
				) : (
					<div className='normal-text'>
						<span>You have not made any reservations yet</span>
					</div>
				)}
				{!stateInfo ? (
					<Link prefetch={false} href={this.onExploreClickLink()}>
						<a>
							<div
								className='explore-button'
								onClick={this.onExploreClick}
							>
								<span>Explore new activites</span>
							</div>
						</a>
					</Link>
				) : null}
			</div>
		);
	}
}

export default NoBookingsFound;
