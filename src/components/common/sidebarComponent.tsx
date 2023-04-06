import React from 'react';
import Link from 'next/link';

import LSpan from './localizedTags/localizedSpan';

type Props = {
    displayText?: string;
    clickUrl?: string;
    currentPageUrl?: string;
    className?: string;
};

class SidebarComponent extends React.Component<Props> {

	getSidebarComponent() {
		const { displayText, clickUrl, currentPageUrl, className } = this.props;
		const selected = currentPageUrl === clickUrl ? 'selected' : '';
		return (
			<Link
				className='sidebar-component-link-wrapper block'
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
				href={this.props.clickUrl}
			>
				<a className='sidebar-component-link-wrapper block'>
					<div
						className={`sidebar-component ${selected} ${
							className || ''
						}`}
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
