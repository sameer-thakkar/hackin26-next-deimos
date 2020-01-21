import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from './embedSVG';

class CollapsibleSection extends React.PureComponent {
	constructor(props) {
		super(props);
		this.tourListPageSVG = require('../../../../static/svg/tour-list-page.svg');
		this.state = {
			isCollapsed: this.props.initiallyClosed,
		};
	}
	onHeaderClick = () => {
		this.setState({ isCollapsed: !this.state.isCollapsed });
	};
	render() {
		return (
			<div
				className={`collapsible-section ${this.props.className} ${
					this.state.isCollapsed ? 'collapsed' : ''
				}`}
			>
				<div
					className='collapsible-section-header'
					onClick={this.onHeaderClick}
				>
					<h3>{this.props.sectionName}</h3>
					<EmbedSvg
						path={this.tourListPageSVG}
						symbolID='down-no-tail-arrow'
					/>
				</div>
				<div className='collapsible-section-content'>
					{this.props.children}
				</div>
			</div>
		);
	}
}

CollapsibleSection.propTypes = {
	className: PropTypes.string,
	sectionName: PropTypes.string.isRequired,
	children: PropTypes.node.isRequired,
	initiallyClosed: PropTypes.bool,
};

CollapsibleSection.defaultProps = {
	initiallyClosed: false,
};
export default CollapsibleSection;
