import React from 'react';
import PropTypes from 'prop-types';
import withAmp from 'HOC/withAmp';

/**
 * Floating Action Button
 * @author shivi
 */

class FAB extends React.Component {
	static propTypes = {
		clickCallback: PropTypes.func,
		children: PropTypes.node,
		className: PropTypes.string,
		amp: PropTypes.bool,
		ampClickUrl: PropTypes.string,
	};
	clickEvent = () => {
		if (this.props.clickCallback) this.props.clickCallback();
	};
	render() {
		const { amp, ampClickUrl, className, children } = this.props;

		const fab = (
			<div className={`core-fab ${className}`} onClick={this.clickEvent}>
				{children}
			</div>
		);

		if (amp) {
			return (
				<a className='block' href={ampClickUrl}>
					{fab}
				</a>
			);
		}
		return fab;
	}
}

FAB.defaultProps = {
	className: '',
};

export default withAmp(FAB);
