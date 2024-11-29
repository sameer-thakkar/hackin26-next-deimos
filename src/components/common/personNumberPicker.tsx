import React from 'react';

type Props = {
	id?: number;
	personType?: string;
	displayName?: string;
	profileText?: string;
	selectedNumber: number;
	minNumber?: number;
	maxNumber?: number;
	price: number;
	cutPrice?: string;
	onSelectionChange?: (...args: any[]) => any;
	isPriceFromBreakup?: boolean;
	paxAvailability: PaxAvailability[];
	greaterThanMaxSelectionAttempted?: ({
		value,
		personType,
		maxPax,
	}: {
		value: number;
		personType: string;
		maxPax: number;
	}) => void;
	cardIndex: number;
	showScarcityBooster?: boolean;
};

export default class PersonNumberPicker extends React.Component<Props> {
	componentDidMount() {
		const { onSelectionChange, personType, selectedNumber } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onSelectionChange(personType, selectedNumber, false);
	}

	shouldComponentUpdate(nextProps: Props) {
		return (
			nextProps.personType !== this.props.personType ||
			nextProps.displayName !== this.props.displayName ||
			nextProps.profileText !== this.props.profileText ||
			nextProps.selectedNumber !== this.props.selectedNumber ||
			nextProps.minNumber !== this.props.minNumber ||
			nextProps.maxNumber !== this.props.maxNumber ||
			nextProps.price !== this.props.price ||
			nextProps.cutPrice !== this.props.cutPrice ||
			nextProps.onSelectionChange !== this.props.onSelectionChange
		);
	}
}
