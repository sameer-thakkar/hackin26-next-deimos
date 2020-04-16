import React from 'react';
import PropTypes from 'prop-types';

class EmbedSVG extends React.PureComponent {
	getSvg = () => {
		const { path, symbolID, ...otherProps } = this.props;
		return (
			<svg {...otherProps} xmlns='http://www.w3.org/2000/svg'>
				{path && <use xlinkHref={`${path}#${symbolID}`} />}
			</svg>
		);
	};
	render() {
		return this.getSvg();
	}
}

EmbedSVG.propTypes = {
	path: PropTypes.string,
	symbolID: PropTypes.string,
	className: PropTypes.string,
};

export default EmbedSVG;
