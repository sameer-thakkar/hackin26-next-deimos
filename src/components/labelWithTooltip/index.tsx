import { useEffect, useRef, useState } from 'react';

import { Icon, Text } from '@headout/eevee';
import InfoCircleSvg from '@headout/onix/web/ui/stroke/InfoCircle';

import Conditional from 'Components/common/conditional';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import { tooltipStyles } from './styles';

export type TooltipPosition = 'top' | 'bottom';

const TooltipContents = ({
	changeRenderOverlayState,
	tooltipHeader,
	tooltipContent,
	position,
}: {
	changeRenderOverlayState: (p: boolean) => void;
	tooltipHeader: React.ReactNode;
	tooltipContent: React.ReactNode;
	position: TooltipPosition;
}) => {
	const [showOverlay, setShowOverlay] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => {
			setShowOverlay(true);
		}, 10);

		return () => {
			clearTimeout(timer);
		};
	}, []);

	const close = () => {
		if (!showOverlay) return;
		setShowOverlay(false);

		if (closeTimeoutRef.current) {
			clearTimeout(closeTimeoutRef.current);
		}

		closeTimeoutRef.current = setTimeout(() => {
			changeRenderOverlayState(false);
			closeTimeoutRef.current = null;
		}, 350);
	};

	useEffect(() => {
		return () => {
			if (closeTimeoutRef.current) {
				clearTimeout(closeTimeoutRef.current);
			}
		};
	}, []);

	useCaptureClickOutside(ref, close);

	const styles = tooltipStyles({ position });

	return (
		<div
			data-trust-overlay-open={showOverlay}
			ref={ref}
			className={styles.overlayContainer}
		>
			<Text className={styles.overlayHeading}>{tooltipHeader}</Text>
			<Text className={styles.overlayContents}>{tooltipContent}</Text>
		</div>
	);
};

export interface TLabelWithTooltipProps {
	label: React.ReactNode;
	tooltipHeader: React.ReactNode;
	tooltipContent: React.ReactNode;
	position?: TooltipPosition;
}

export const LabelWithTooltip = ({
	label,
	tooltipHeader,
	tooltipContent,
	position = 'bottom',
}: TLabelWithTooltipProps) => {
	const [renderOverlay, setRenderOverlay] = useState(false);

	const styles = tooltipStyles({ position });

	const openOverlay = () => {
		setRenderOverlay(true);
	};

	const closeOverlay = () => {
		setRenderOverlay(false);
	};

	return (
		<button
			onMouseEnter={openOverlay}
			onMouseLeave={closeOverlay}
			onClick={openOverlay}
			aria-expanded={renderOverlay}
			className={styles.titleContainer}
		>
			{label}
			<div className={styles.infoIcon}>
				<Icon
					svg={InfoCircleSvg}
					height={16}
					width={16}
					aria-label='info-circle-svg'
				/>

				<Conditional if={renderOverlay}>
					<TooltipContents
						tooltipHeader={tooltipHeader}
						tooltipContent={tooltipContent}
						changeRenderOverlayState={setRenderOverlay}
						position={position}
					/>
				</Conditional>
			</div>
		</button>
	);
};
