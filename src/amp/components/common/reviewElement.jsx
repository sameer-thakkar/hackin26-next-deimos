import React from 'react';
import PropTypes from 'prop-types';
import StringUtils from 'Utils/stringUtils';
import DateUtils from 'Utils/dateUtils';

export default class ReviewElement extends React.PureComponent {
	static propTypes = {
		nonCustomerName: PropTypes.string.isRequired,
		rating: PropTypes.number.isRequired,
		title: PropTypes.string.isRequired,
		content: PropTypes.string.isRequired,
		reviewerImageUrl: PropTypes.string,
		reviewTime: PropTypes.number,
	};

	getReviewTime = () => DateUtils.format(this.props.reviewTime, 'mmm, yyyy');

	getFirstName() {
		return StringUtils.capitalizeFirstLetter(
			StringUtils.getFirstName(this.props.nonCustomerName),
		);
	}
}
