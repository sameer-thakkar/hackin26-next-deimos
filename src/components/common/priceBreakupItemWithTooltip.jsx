import React from 'react';
import PropTypes from 'prop-types';
import enhanceWithClickOutside from 'react-click-outside';
import PlatformUtils from 'Utils/platformUtils';
import Tooltip from '../core/common/toolTip';
import EmbedSvg from '../core/common/embedSVG';
import Conditional from '../core/common/conditional';

const TRIGGER_CONDITION = { CLICK: 'CLICK', HOVER: 'HOVER' };

class PriceBreakupItemTooltip extends React.PureComponent {
	static propTypes = {
		text: PropTypes.any,
		tooltipHTML: PropTypes.node.isRequired,
		position: PropTypes.string,
		triggerCondition: PropTypes.string,
		walletIcon: PropTypes.bool,
		disableToolTipIcon: PropTypes.bool,
		children: PropTypes.element,
		className: PropTypes.string,
	};

	state = { isTooltipOpen: false };

	getSvg = icon => <EmbedSvg path={this.walletSvg} symbolID={icon} />;

	isHoverTheTrigger = () =>
		this.props.triggerCondition === TRIGGER_CONDITION.HOVER; // Default is click

	toggleTooltip = () => {
		if (this.isHoverTheTrigger()) {
			return;
		}
		if (this.state.isTooltipOpen) {
			this.setState({ isTooltipOpen: false });
			this.toggleCursorPointer(true);
		} else {
			this.setState({ isTooltipOpen: true });
			this.toggleCursorPointer(false);
		}
	};

	handleClickOutside() {
		this.setState({ isTooltipOpen: false });
		this.toggleCursorPointer(true);
	}

	// Note: Need to do the following to detect an external click on mobile ios Safari: https://github.com/kentor/react-click-outside/issues/4
	toggleCursorPointer = isCursorPointer => {
		if (!isCursorPointer) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'cursor-pointer'
					: ' cursor-pointer';
		} else if (isCursorPointer) {
			window.document.body.className = window.document.body.className.replace(
				/(?:\scursor-pointer|cursor-pointer\s|^cursor-pointer)/,
				'',
			);
		}
	};

	walletSvg = require('Static/svg/product.svg');

	checkoutSvg = require('Static/svg/checkout.svg');

	render() {
		const {
			walletIcon,
			text,
			position,
			tooltipHTML,
			children,
			className = '',
		} = this.props;
		const { isTooltipOpen } = this.state;
		return (
			<div className={`breakup-item ${className}`}>
				<div className='info-item-wrapper' onClick={this.toggleTooltip}>
					<div className='info-item'>
						<Conditional if={walletIcon}>
							{this.getSvg('wallet')}
						</Conditional>
						<span>{text || children}</span>
						{!PlatformUtils.isDesktop() ? (
							<EmbedSvg
								path={this.checkoutSvg}
								className='tooltip-svg'
								symbolID='info-icon'
							/>
						) : null}
					</div>
					<Conditional if={isTooltipOpen}>
						<Tooltip
							position={position || 'bc'}
							className='info-item-tooltip-container'
							show={isTooltipOpen}
						>
							{tooltipHTML}
						</Tooltip>
					</Conditional>
				</div>
			</div>
		);
	}
}

export default enhanceWithClickOutside(PriceBreakupItemTooltip);
