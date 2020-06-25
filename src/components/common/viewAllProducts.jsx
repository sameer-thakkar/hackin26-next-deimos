import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { strings } from 'Constants/strings';

class ViewAllProducts extends React.Component {
	static propTypes = {
		title: PropTypes.string,
		buttonText: PropTypes.string,
		viewAllLink: PropTypes.string.isRequired,
		href: PropTypes.string.isRequired,
		filterQuery: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.componentName = 'view-all-products';
	}

	render() {
		const { title, viewAllLink, buttonText, href } = this.props;
		return (
			<Link prefetch={false} href={href} as={viewAllLink}>
				<a className='view-all-products-wrapper block'>
					{title ? <h4 className='view-all-title'>{title}</h4> : null}
					<div className='view-all-button'>
						{buttonText || strings.CMN_VIEW_ALL}
					</div>
				</a>
			</Link>
		);
	}
}

export default ViewAllProducts;
