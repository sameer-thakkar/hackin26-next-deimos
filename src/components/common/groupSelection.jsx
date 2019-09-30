import React from 'react';
import PropTypes from 'prop-types';
import { Map } from 'immutable';
import Gen from 'Utils/gen';

export default class GroupSelection extends React.Component {
	static propTypes = {
		finalProfileGroups: PropTypes.object.isRequired,
		originalProfileGroups: PropTypes.object.isRequired,
		groupSize: PropTypes.number.isRequired,
		minNumber: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		currency: PropTypes.object.isRequired,
		onGroupSizeChange: PropTypes.func.isRequired,
	};

	shouldComponentUpdate(nextProps) {
		const {
			finalProfileGroups,
			originalProfileGroups,
			groupSize,
			currency,
			onGroupSizeChange,
		} = this.props;
		return (
			Gen.jsonEquals(nextProps.finalProfileGroups, finalProfileGroups) ||
			Gen.jsonEquals(
				nextProps.originalProfileGroups,
				originalProfileGroups,
			) ||
			nextProps.groupSize !== groupSize ||
			nextProps.currency !== currency ||
			nextProps.onGroupSizeChange !== onGroupSizeChange
		);
	}

	getOriginalPriceMap() {
		let priceMap = new Map();
		this.props.originalProfileGroups.map(
			({ people, price }) => (priceMap = priceMap.set(people, price)),
		);
		return priceMap;
	}

	handleSelectionChange = groupSize => {
		const { onGroupSizeChange } = this.props;
		onGroupSizeChange(groupSize);
	};

	render() {
		const groupComponent = this.getGroupComponent();
		return <div className='group-selection-wrapper'>{groupComponent}</div>;
	}
}
