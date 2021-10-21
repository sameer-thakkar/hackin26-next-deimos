import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import enhanceWithClickOutside from 'react-click-outside';
import PlatformUtils from 'Utils/platformUtils';
import Tooltip from './toolTip';
import Conditional from '../conditional';
import { InfoIconSvg } from 'Assets/svg/checkout';
import { trackEvent } from 'Utils/analytics';
import { CashWings } from 'Assets/commonSvgs';

const TRIGGER_CONDITION = { CLICK: 'CLICK', HOVER: 'HOVER' };

const InfoItem = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;

	img {
		margin-right: 0.4rem;
	}
`;

class PriceBreakupItemTooltip extends React.Component {
	static propTypes = {
		text: PropTypes.any,
		tooltipHTML: PropTypes.node,
		position: PropTypes.string,
		triggerCondition: PropTypes.string,
		disableToolTipIcon: PropTypes.bool,
		children: PropTypes.element,
		className: PropTypes.string,
		tooltipType: PropTypes.string,
	};

	state = { isTooltipOpen: false };

	isMobile = !PlatformUtils.isDesktop();

	isClickTheTrigger = () =>
		this.props.triggerCondition === TRIGGER_CONDITION.CLICK; // Default is hover

	onTooltipClick = () => {
		if (!this.isClickTheTrigger() && !this.isMobile) return;
		this.trackTooltip();

		if (this.state.isTooltipOpen) {
			this.setState({ isTooltipOpen: false });
			this.toggleCursorPointer(true);
		} else {
			this.setState({ isTooltipOpen: true });
			this.toggleCursorPointer(false);
		}
	};

	trackTooltip = () => {
		const { tooltipType } = this.props;
		const { trackTooltipEvent } = this.state;

		if (trackTooltipEvent) return;

		this.setState({ trackTooltipEvent: true }, () => {
			trackEvent({
				eventName: 'Tooltip Viewed',
				...(tooltipType && { 'Tooltip Type': tooltipType }),
			});
		});
	};

	onTooltipHover = () => {
		if (this.isMobile || this.isClickTheTrigger()) return;
		this.trackTooltip();

		this.setState({ isTooltipOpen: true });
		this.toggleCursorPointer(false);
	};

	handleClickOutside = () => {
		if (!this.isClickTheTrigger() && !this.isMobile) return;

		this.setState({ isTooltipOpen: false });
		this.toggleCursorPointer(true);
	};

	handleHoverOut = () => {
		if (this.isMobile || this.isClickTheTrigger()) return;

		this.timer();
	};

	timer = () =>
		setTimeout(() => {
			this.setState({ isTooltipOpen: false });
			this.toggleCursorPointer(true);
		}, 300);

	onTooltipContentHover = () => {
		if (this.isMobile || this.isClickTheTrigger()) return;

		clearTimeout(this.timer);
	};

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
			text,
			position,
			tooltipHTML,
			children,
			className = '',
		} = this.props;
		const { isTooltipOpen } = this.state;

		return (
			<div
				className={`breakup-item ${className}`}
				onMouseEnter={this.onTooltipHover}
				onMouseLeave={this.handleHoverOut}
			>
				<div className='cursor-pointer' onClick={this.onTooltipClick}>
					<InfoItem>
						<CashWings />
						<span>{text || children}</span>
						{!PlatformUtils.isDesktop() ? (
							<InfoIconSvg className='tooltip-svg' />
						) : null}
					</InfoItem>
					<Conditional if={isTooltipOpen}>
						<Tooltip
							position={position || 'bc'}
							show={isTooltipOpen}
							onHover={this.onTooltipContentHover}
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
