import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import enhanceWithClickOutside from 'react-click-outside';
import PlatformUtils from 'Utils/platformUtils';
import Tooltip from './toolTip';
import EmbedSvg from './embedSVG';
import Conditional from './conditional';
import { InfoIconSvg } from 'Assets/svg/checkout';
import { trackEvent } from 'Utils/analytics';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import Drawer from 'Components/mobile/drawer';

const TRIGGER_CONDITION = { CLICK: 'CLICK', HOVER: 'HOVER' };

const CashbackText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const InfoItem = styled.div`
	display: flex;
	justify-content: left;
	column-gap: 0.8rem;
	align-items: center;

	svg {
		margin-top: 0.1rem;
		height: 1.6rem;
		width: 1.6rem;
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
			text,
			position,
			tooltipHTML,
			children,
			className = '',
			icon,
			heading = '',
		} = this.props;
		const { isTooltipOpen: isActive } = this.state;
		const isMobile = !PlatformUtils.isDesktop();
		const renderElement = isMobile ? (
			<Drawer
				closeHandler={this.toggleTooltip}
				contents={tooltipHTML}
				isActive={isActive}
				heading={heading}
			/>
		) : (
			<Tooltip
				position={position || 'bc'}
				className='info-item-tooltip-container'
				show={isActive}
			>
				{tooltipHTML}
			</Tooltip>
		);
		return (
			<div className={`info-item-wrapper cursor-pointer ${className}`}>
				<InfoItem onClick={this.toggleTooltip}>
					{icon}
					<CashbackText>{text || children}</CashbackText>
					<Conditional if={isMobile}>
						<InfoIconSvg className='tooltip-svg' />
					</Conditional>
				</InfoItem>
				<Conditional if={isActive}>{renderElement}</Conditional>
			</div>
		);
	}
}

const BreakupItemTooltip = enhanceWithClickOutside(PriceBreakupItemTooltip);

export default BreakupItemTooltip;
