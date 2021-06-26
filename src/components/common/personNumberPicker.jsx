import React from 'react';
import PropTypes from 'prop-types';

export default class PersonNumberPicker extends React.Component {
	static propTypes = {
		id: PropTypes.number.isRequired,
		personType: PropTypes.string.isRequired,
		displayName: PropTypes.string.isRequired,
		profileText: PropTypes.string.isRequired,
		selectedNumber: PropTypes.number.isRequired,
		minNumber: PropTypes.number.isRequired,
		maxNumber: PropTypes.number.isRequired,
		price: PropTypes.string.isRequired,
		cutPrice: PropTypes.string,
		onSelectionChange: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const { onSelectionChange, personType, selectedNumber } = this.props;
		onSelectionChange(personType, selectedNumber, false);
	}

	shouldComponentUpdate(nextProps) {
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
