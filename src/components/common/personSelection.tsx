import React from 'react';

import type { PaxTypes } from 'ReduxTypes/paxStore';

import 'Utils/gen';

type Props = {
	tourGroupId?: number;
	finalProfilePersons?: any;
	selectionMap?: any;
	minNumber?: number;
	maxNumber?: number;
	currency?: any;
	onPersonSelectionChange?: (...args: any[]) => any;
	product: any;
	breakup: any;
	paxAvailability: PaxAvailability[];
	tour: Record<string, any>;
	showScarcityBooster?: boolean;
	paxTypes?: PaxTypes;
};

export default class PersonSelection extends React.Component<Props> {
	getTotalSelections() {
		const { selectionMap } = this.props;
		return Object.values(selectionMap).reduce(
			(people, total) => (total as any) + (people as any),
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

	handleSelectionChange = (personType: any, val: any) => {
		const { onPersonSelectionChange, selectionMap } = this.props;
		const updatedSelectionMap = {
			...selectionMap,
			[personType.toUpperCase()]: val,
		};
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPersonSelectionChange(updatedSelectionMap);
	};
}
