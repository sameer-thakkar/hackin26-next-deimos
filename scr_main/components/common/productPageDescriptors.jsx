import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { Cookies } from 'react-cookie';
import DateUtils from 'Utils/dateUtils';
import ProductUtils from 'Utils/productUtils';
import { isAffiliate } from 'Utils/conciergeUtils';
import TourDescriptor from './tourDescriptor';

import { strings } from 'Constants/strings';

export default class ProductPageDescriptors extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor(props) {
		super(props);
		this.descriptors = {
			FREE_CANCELLATION: {
				icon: 'circle-cancel',
				label: strings.PPD_FREE_CANCEL,
			},
			HOTEL_PICKUP: { icon: 'taxi', label: strings.PPD_HOTEL_PICKUP },
			INSTANT_CONFIRMATION: {
				icon: 'instant',
				label: strings.PPD_INSTANT_CONFIRMATION,
			},
			MOBILE_TICKET: { icon: 'mobile', label: strings.PPD_SHOW_TICKETS },
			SKIP_THE_LINE: { icon: 'skip', label: strings.PPD_SKIP_LINE },
		};
	}

	getDescriptorList() {
		const {
			// neighbourhood,
			flexiDate,
			minDuration,
			maxDuration,
			descriptors,
		} = this.props.product;

		const cashbackText = !isAffiliate(this.props.cookies)
			? ProductUtils.getCashbackString(this.props.product)
			: null;
		// const hasNeighbourhood = this.hasNeighbourhood(neighbourhood);
		let durationText;

		// For durationHTML
		if (!minDuration || !maxDuration) {
			durationText = strings.PPD_FLEXI_HOURS;
		} else {
			const durationMin = DateUtils.formatDurationToHoursMinutes(
				minDuration,
			);
			const durationMax = DateUtils.formatDurationToHoursMinutes(
				maxDuration,
			);
			if (minDuration === maxDuration) {
				durationText = `${durationMin}`;
			} else {
				durationText = `${durationMin} - ${durationMax}`;
			}
		}

		const flexiDateDescriptor = flexiDate
			? { icon: 'flexidate', label: strings.PPD_FLEXI_DATE }
			: null;
		// const NeighbourhoodDescriptor = hasNeighbourhood ? {icon: 'location', label: neighbourhood} : null;
		const cashbackDescriptor = cashbackText
			? { icon: 'wallet', label: cashbackText }
			: null;
		const descriptorList = descriptors
			.map(descriptor => this.descriptors[descriptor.get('code')])
			.toJS()
			.concat([flexiDateDescriptor, cashbackDescriptor]);

		if (descriptorList.filter(x => x).length > 0) {
			const DurationDescriptor = { icon: 'clock', label: durationText };
			descriptorList.push(DurationDescriptor);
		}

		return new List(descriptorList)
			.filter(x => x)
			.map((props, i) => (
				<TourDescriptor
					icon={props.icon}
					label={props.label}
					key={'descriptor'.concat(i)}
				/>
			));
	}

	// hasNeighbourhood = (neighbourhood) => !(!neighbourhood || neighbourhood.length === 0);
}
