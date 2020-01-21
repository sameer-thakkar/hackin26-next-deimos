import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../../core/common/embedSVG';

class SplitDescription extends React.PureComponent {
	static propTypes = {
		symbolID: PropTypes.string.isRequired,
		width: PropTypes.string.isRequired,
		title: PropTypes.string.isRequired,
		content: PropTypes.string.isRequired,
	};

	constructor(props, context) {
		super(props, context);
		this.aboutUsSvg = require('../../../../static/svg/about-us.svg');
	}

	render() {
		const divStyle = {
			width: `${this.props.width}%`,
		};
		return (
			<div className='split-component-wrapper' style={divStyle}>
				<EmbedSvg
					path={this.aboutUsSvg}
					symbolID={this.props.symbolID}
				/>
				<h4 className='split-component-title'>{this.props.title}</h4>
				<p className='split-component-content'>{this.props.content}</p>
			</div>
		);
	}
}

export default SplitDescription;
