import React from 'react';
import PropTypes from 'prop-types';
import SidebarComponent from './sidebarComponent';

// TODO: Sidebar object should be a proper model written somewhere so that they know what all props to pass in

class Sidebar extends React.Component {
	static propTypes = {
		title: PropTypes.string.isRequired,
		sidebarObjects: PropTypes.array.isRequired,
		currentPageUrl: PropTypes.string,
		className: PropTypes.string,
	};

	getSidebar() {
		const sidebarComponents = this.props.sidebarObjects.map(
			(sidebarObject, index) => (
				<SidebarComponent
					displayText={sidebarObject.displayText}
					clickUrl={sidebarObject.clickUrl}
					currentPageUrl={this.props.currentPageUrl}
					className={this.props.className}
					key={index}
				/>
			),
		);
		return (
			<div className='sidebar'>
				<div className='sidebar-heading'>
					<span>{this.props.title}</span>
				</div>
				<div className='sidebar-components'>{sidebarComponents}</div>
			</div>
		);
	}

	render() {
		return this.getSidebar();
	}
}

export default Sidebar;
