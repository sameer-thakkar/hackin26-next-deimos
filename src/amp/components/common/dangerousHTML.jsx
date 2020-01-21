import React from 'react';
import PropTypes from 'prop-types';

/**
 *
 * @author pulkit
 */

class DangerousHTML extends React.Component {
	static propTypes = {
		html: PropTypes.string,
		className: PropTypes.string,
	};
	shouldComponentUpdate(nextProps) {
		return (
			nextProps.html !== this.props.html ||
			nextProps.className !== this.props.className
		);
	}
	render() {
		const html = this.props.html;
		return html ? (
			<div
				className={this.props.className || ''}
				dangerouslySetInnerHTML={{ __html: this.props.html }}
			/>
		) : null;
	}
}

export default DangerousHTML;
