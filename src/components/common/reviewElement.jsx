import React from 'react';
import PropTypes from 'prop-types';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';

export default class ReviewElement extends React.PureComponent {
	static propTypes = {
		nonCustomerName: PropTypes.string,
		rating: PropTypes.number,
		title: PropTypes.string,
		content: PropTypes.string,
		reviewerImageUrl: PropTypes.string,
		reviewTime: PropTypes.number,
	};

	getFirstName() {
		return capitalizeFirstLetter(getFirstName(this.props.nonCustomerName));
	}
}
