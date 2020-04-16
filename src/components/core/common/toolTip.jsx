import React from 'react';
import PropTypes from 'prop-types';

class ToolTip extends React.Component {
	static propTypes = {
		children: PropTypes.object,
		position: PropTypes.oneOf([
			'tl',
			'tr',
			'bl',
			'br',
			'l',
			'r',
			'tc',
			'bc',
		]),
		className: PropTypes.string,
		onShow: PropTypes.func,
		onHide: PropTypes.func,
		show: PropTypes.bool,
	};

	componentWillReceiveProps(nextProps) {
		const { show } = this.props;
		if (show !== nextProps.show) {
			if (show) {
				this.onShow();
			} else {
				this.onHide();
			}
		}
	}

	onShow = () => {
		const { onShow } = this.props;
		if (onShow) onShow();
	};

	onHide = () => {
		const { onHide } = this.props;
		if (onHide) onHide();
	};

	getClass = () => {
		const { position, show, className } = this.props;
		const pos = position || 'bl';
		const hide = show ? '' : 'core-tooltip-hide';
		return `${className || ''} ${hide} core-tooltip-${pos}`;
	};

	render() {
		const { children } = this.props;
		return (
			<div className={`core-tooltip-wrapper ${this.getClass()}`}>
				<div className='core-tooltip-container'>
					<div className='core-tooltip'>
						<div className='core-tooltip-text'>{children}</div>
					</div>
				</div>
			</div>
		);
	}
}

export default ToolTip;
