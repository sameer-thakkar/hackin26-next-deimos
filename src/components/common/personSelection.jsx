import React from 'react';
import PropTypes from 'prop-types';
import { Map } from 'immutable';
import Gen from 'Utils/gen';

export default class PersonSelection extends React.Component {
	static propTypes = {
		tourGroupId: PropTypes.number.isRequired,
		finalProfilePersons: PropTypes.object.isRequired,
		originalProfilePersons: PropTypes.object.isRequired,
		selectionMap: PropTypes.object.isRequired,
		minNumber: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		currency: PropTypes.object.isRequired,
		onPersonSelectionChange: PropTypes.func.isRequired,
	};

	getTotalSelections() {
		return this.props.selectionMap
			.valueSeq()
			.reduce((people, total) => total + people);
	}

	getMinNumber() {
		if (this.props.finalProfilePersons.size > 1) {
			return 0;
		}
		return 1;
	}

	getMaxNumber() {
		return this.props.maxNumber;
	}

	getOriginalPriceMap() {
		let priceMap = new Map();
		this.props.originalProfilePersons.map(
			(profileType) => {
				const { type, price } = profileType;
				return priceMap = priceMap.set(type.toUpperCase(), price)
			}
		);
		return priceMap;
	}

	handleSelectionChange = (personType, val) => {
		const { onPersonSelectionChange, selectionMap } = this.props;
		const updatedSelectionMap = selectionMap.set(
			personType.toUpperCase(),
			val,
		);
		onPersonSelectionChange(updatedSelectionMap);
	};
}
