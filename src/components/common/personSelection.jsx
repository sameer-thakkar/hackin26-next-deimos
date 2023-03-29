import React from 'react';
import PropTypes from 'prop-types';

import 'Utils/gen';

export default class PersonSelection extends React.Component {
	static propTypes = {
		tourGroupId: PropTypes.number,
		finalProfilePersons: PropTypes.object,
		selectionMap: PropTypes.object,
		minNumber: PropTypes.number,
		maxNumber: PropTypes.number,
		currency: PropTypes.object,
		onPersonSelectionChange: PropTypes.func,
	};

	getTotalSelections() {
		const { selectionMap } = this.props;
		return Object.values(selectionMap).reduce(
			(people, total) => total + people,
			0,
		);
	}

	getMinNumber() {
		if (this.props.finalProfilePersons.length > 1) {
			return 0;
		}
		return 1;
	}

	getMaxNumber() {
		return this.props.maxNumber;
	}

	handleSelectionChange = (personType, val) => {
		const { onPersonSelectionChange, selectionMap } = this.props;
		const updatedSelectionMap = {
			...selectionMap,
			[personType.toUpperCase()]: val,
		};
		onPersonSelectionChange(updatedSelectionMap);
	};
}
