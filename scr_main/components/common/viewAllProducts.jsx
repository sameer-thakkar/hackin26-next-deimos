import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import { strings } from 'Constants/strings';

class ViewAllProducts extends React.Component {
	static propTypes = {
		title: PropTypes.string,
		buttonText: PropTypes.string,
		viewAllLink: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.componentName = 'view-all-products';
	}

	render() {
		const { title, viewAllLink, buttonText } = this.props;
		return (
			<Link className='view-all-products-wrapper block' to={viewAllLink}>
				{title ? <h4 className='view-all-title'>{title}</h4> : null}
				<div className='view-all-button'>
					{buttonText || strings.CMN_VIEW_ALL}
				</div>
			</Link>
		);
	}
}

export default ViewAllProducts;
