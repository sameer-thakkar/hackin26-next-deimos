import type { MutableRefObject, ReactElement } from 'react';
import React, {
	useEffect,
	useImperativeHandle,
	useMemo,
	useState,
} from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Drawer from 'Components/mobile/drawer';

import { InfoIconSvg } from 'Assets/svg/checkout';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';
import Tooltip from './toolTip';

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
	column-gap: 0.5rem;
	align-items: center;

	svg {
		margin-top: 0.0625rem;
		height: 1rem;
		width: 1rem;
	}
`;

type PriceBreakupItemTooltipPropType = {
	position?: 'tl' | 'tr' | 'bl' | 'br' | 'l' | 'r' | 'tc' | 'bc';
	text?: any;
	tooltipType?: string;
	tooltipHTML?: any;
	children?: ReactElement;
	className?: string;
	qaMarker?: string;
	icon?: string | ReactElement | null;
	heading?: string;
	triggerCondition?: 'CLICK' | 'HOVER' | null;
	trackMultiple?: boolean;
	hideOverflow?: boolean;
	showInfoIconOnMobile?: boolean;
	renderDesktopToolTipOnMobile?: boolean;
	tooltipRef?: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
	isSelectScreenExperiment?: boolean;
	skipHidingBottomBar?: boolean;
};

const PriceBreakupItemTooltip = ({
	tooltipType,
	text,
	position,
	tooltipHTML,
	children,
	className = '',
	icon = null,
	heading = '',
	triggerCondition = null,
	trackMultiple = false,
	hideOverflow = false,
	showInfoIconOnMobile = true,
	qaMarker,
	renderDesktopToolTipOnMobile = false,
	tooltipRef,
	isSelectScreenExperiment,
	skipHidingBottomBar = false,
}: PriceBreakupItemTooltipPropType) => {
	const [isTooltipOpen, toggleTooltip] = useState(false);

	const [trackedTooltipEvent, markAsTracked] = useState(false);

	const isMobile = useMemo(() => !PlatformUtils.isDesktop(), []);
	const { toggleInfo } = useVariantCard() ?? {};

	const isClickTheTrigger = triggerCondition === TRIGGER_CONDITION.CLICK; // Default is hover

	useEffect(() => {
		toggleInfo?.(isTooltipOpen);
	}, [isTooltipOpen]);

	const onTooltipClick = () => {
		if (!isClickTheTrigger && !isMobile) return;
		const bottomBar = document.querySelector(
			'.bottom-bar',
		) as HTMLDivElement;

		trackTooltip();
		if (isTooltipOpen) {
			toggleTooltip(false);
			toggleCursorPointer(true);
			if (!skipHidingBottomBar) {
				bottomBar?.classList.add('bottom-bar-show');
			}
		} else {
			toggleTooltip(true);
			toggleCursorPointer(false);
			if (!skipHidingBottomBar) {
				bottomBar?.classList.remove('bottom-bar-show');
			}
		}
	};

	const closeTooltip = () => {
		if (isTooltipOpen) {
			const bottomBar = document.querySelector(
				'.bottom-bar',
			) as HTMLDivElement;

			toggleTooltip(false);
			toggleCursorPointer(true);
			bottomBar?.classList.add('bottom-bar-show');
		}
	};

	const trackTooltip = () => {
		if (!trackMultiple && trackedTooltipEvent) return;

		trackEvent({
			eventName: 'Tooltip Viewed',
			...(tooltipType && {
				[ANALYTICS_PROPERTIES.TOOLTIP_TYPE]: tooltipType,
			}),
		});
		markAsTracked(true);
	};

	const onTooltipHover = () => {
		if (isMobile || isClickTheTrigger) return;

		trackTooltip();
		toggleTooltip(true);
		toggleCursorPointer(false);
	};

	const handleHoverOut = () => {
		if (isMobile || isClickTheTrigger) return;

		(window as any).tooltipTimer = setTimeout(() => {
			toggleTooltip(false);
			toggleCursorPointer(true);
		}, 300);
	};

	const onTooltipContentHover = () => {
		if (isMobile || isClickTheTrigger) return;

		clearTimeout((window as any).tooltipTimer);
	};

	// Note: Need to do the following to detect an external click on mobile ios Safari: https://github.com/kentor/react-click-outside/issues/4
	const toggleCursorPointer = (isCursorPointer: any) => {
		if (!isCursorPointer) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'cursor-pointer'
					: ' cursor-pointer';
		} else if (isCursorPointer) {
			window.document.body.className =
				window.document.body.className.replace(
					/(?:\scursor-pointer|cursor-pointer\s|^cursor-pointer)/,
					'',
				);
		}
	};

	useImperativeHandle(tooltipRef, () => ({
		closeTooltip,
	}));

	const renderElement =
		isMobile && !renderDesktopToolTipOnMobile ? (
			<Drawer
				closeHandler={onTooltipClick}
				contents={tooltipHTML}
				isActive={isTooltipOpen}
				heading={heading}
				isSelectScreenExperiment={isSelectScreenExperiment}
			/>
		) : (
			<Tooltip
				position={position || 'bc'}
				className='info-item-tooltip-container'
				show={isTooltipOpen}
				onMouseEnter={onTooltipContentHover}
				hideOverflow={hideOverflow}
			>
				{tooltipHTML}
			</Tooltip>
		);

	return (
		<div
			className={`info-item-wrapper cursor-pointer ${className}`}
			onMouseEnter={onTooltipHover}
			onMouseLeave={handleHoverOut}
			role='tooltip'
			data-qa-marker={qaMarker}
		>
			<InfoItem className='cursor-pointer' onClick={onTooltipClick}>
				{icon}
				<CashbackText>{text || children}</CashbackText>

				<Conditional if={isMobile && showInfoIconOnMobile}>
					<InfoIconSvg className='tooltip-svg' />
				</Conditional>
			</InfoItem>

			<Conditional if={isTooltipOpen}>{renderElement}</Conditional>
		</div>
	);
};

export default PriceBreakupItemTooltip;
