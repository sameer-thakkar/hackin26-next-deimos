import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import enhanceWithClickOutside from 'react-click-outside';
import PlatformUtils from 'Utils/platformUtils';
import Tooltip from './toolTip';
import EmbedSvg from '../embedSVG';
import Conditional from '../conditional';
import { InfoIconSvg } from 'Assets/svg/checkout';
import { trackEvent } from 'Utils/analytics';

const TRIGGER_CONDITION = { CLICK: 'CLICK', HOVER: 'HOVER' };

const InfoItem = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
`;

class PriceBreakupItemTooltip extends React.Component {
	static propTypes = {
		text: PropTypes.any,
		tooltipHTML: PropTypes.node.isRequired,
		position: PropTypes.string,
		triggerCondition: PropTypes.string,
		walletIcon: PropTypes.bool,
		disableToolTipIcon: PropTypes.bool,
		children: PropTypes.element,
		className: PropTypes.string,
		tooltipType: PropTypes.string,
	};

	state = { isTooltipOpen: false };

	getSvg = icon => <EmbedSvg path={this.walletSvg} symbolID={icon} />;

	isHoverTheTrigger = () =>
		this.props.triggerCondition === TRIGGER_CONDITION.HOVER; // Default is click

	toggleTooltip = () => {
		const { tooltipType } = this.props;
		trackEvent({
			eventName: 'Tooltip Viewed',
			...(tooltipType && { 'Tooltip Type': tooltipType }),
		});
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
				<div className='cursor-pointer' onClick={this.toggleTooltip}>
					<InfoItem>
						<Conditional if={walletIcon}>
							{this.getSvg('wallet')}
						</Conditional>
						<span>{text || children}</span>
						{!PlatformUtils.isDesktop() ? (
							<InfoIconSvg className='tooltip-svg' />
						) : null}
					</InfoItem>
					<Conditional if={isTooltipOpen}>
						<Tooltip
							position={position || 'bc'}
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
