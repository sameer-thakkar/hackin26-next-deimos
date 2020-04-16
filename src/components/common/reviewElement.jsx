import React from 'react';
import PropTypes from 'prop-types';
import StringUtils from 'Utils/stringUtils';

export default class ReviewElement extends React.PureComponent {
	static propTypes = {
		nonCustomerName: PropTypes.string,
		rating: PropTypes.number.isRequired,
		title: PropTypes.string.isRequired,
		content: PropTypes.string.isRequired,
		reviewerImageUrl: PropTypes.string,
		reviewTime: PropTypes.number,
	};

	getFirstName() {
		return StringUtils.capitalizeFirstLetter(
			StringUtils.getFirstName(this.props.nonCustomerName),
		);
	}
}
