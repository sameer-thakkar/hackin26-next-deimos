import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LSpan from '../core/common/localizedTags/localizedSpan';

class SidebarComponent extends React.Component {
	static propTypes = {
		displayText: PropTypes.string,
		clickUrl: PropTypes.string,
		currentPageUrl: PropTypes.string,
		className: PropTypes.string,
	};

	getSidebarComponent() {
		const { displayText, clickUrl, currentPageUrl, className } = this.props;
		const selected = currentPageUrl === clickUrl ? 'selected' : '';
		return (
			<Link
				className='sidebar-component-link-wrapper block'
				href={this.props.clickUrl}
			>
				<a className='sidebar-component-link-wrapper block'>
					<div
						className={`sidebar-component ${selected} ${className ||
							''}`}
					>
						<LSpan>{displayText}</LSpan>
					</div>
				</a>
			</Link>
		);
	}

	componentName = 'sidebar-object';

	render() {
		return this.getSidebarComponent();
	}
}

export default SidebarComponent;
