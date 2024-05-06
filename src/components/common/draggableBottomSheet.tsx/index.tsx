import React, {
	forwardRef,
	memo,
	useCallback,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import Conditional from '../conditional';

import { Overlay, Sheet } from './styles';
import { BottomSheetHandle, BottomSheetProps } from './types';

const BottomSheet = forwardRef<BottomSheetHandle, BottomSheetProps>(
	(
		{
			children,
			sheetHeight = '80%',
			dragLimit = 100,
			onCloseCompletion,
			enableDrag,
			header,
		},
		ref,
	) => {
		const [isDragging, setIsDragging] = useState(false);
		const [translateY, setTranslateY] = useState(1000);
		const [overlayOpacity, setOverlayOpacity] = useState(0);
		const [dragEnabled, setDragEnabled] = useState(false);
		const lastTouchY = useRef(0);

		useBodyScrollLock(true);

		useEffect(() => {
			setTimeout(() => {
				setOverlayOpacity(1);
				setTranslateY(0);
			}, 0);
		}, []);

		useEffect(() => {
			if (enableDrag) {
				const timer = setTimeout(() => {
					setDragEnabled(true);
				}, 300);
				return () => clearTimeout(timer);
			} else {
				setDragEnabled(false);
			}
		}, [enableDrag]);

		const handleDrawerClose = useCallback(() => {
			setTranslateY(window.innerHeight);
			setOverlayOpacity(0);
			setTimeout(() => {
				onCloseCompletion?.();
			}, 350);
		}, [onCloseCompletion]);

		useImperativeHandle(ref, () => ({
			closeSheet: handleDrawerClose,
		}));

		const handleDragStart = useCallback(
			e => {
				if (!dragEnabled) return; // Prevent dragging if not enabled
				setIsDragging(true);
				lastTouchY.current = e.clientY || e.touches[0].clientY;
			},
			[dragEnabled],
		);

		const handleDragMove = useCallback(
			e => {
				if (!isDragging) return;
				const currentY = e.clientY || e.touches[0].clientY;
				setTranslateY(prevY =>
					Math.max(0, prevY + (currentY - lastTouchY.current)),
				);
				lastTouchY.current = currentY;
			},
			[isDragging],
		);

		const handleDragEnd = useCallback(() => {
			setIsDragging(false);
			if (translateY > dragLimit) {
				handleDrawerClose();
			} else {
				setTranslateY(0);
			}
		}, [translateY, dragLimit, handleDrawerClose]);

		const eventHandlers = {
			onMouseDown: handleDragStart,
			onTouchStart: handleDragStart,
			onMouseMove: handleDragMove,
			onTouchMove: handleDragMove,
			onMouseUp: handleDragEnd,
			onTouchEnd: handleDragEnd,
			onMouseLeave: handleDragEnd,
		};

		return (
			<Overlay $overlayOpacity={overlayOpacity} $isDragging={isDragging}>
				<div
					role='button'
					id='bottomsheet-overlay'
					tabIndex={0}
					onClick={handleDrawerClose}
					className='backdrop'
				/>
				<Sheet
					{...(dragEnabled ? eventHandlers : {})}
					$sheetHeight={sheetHeight}
					$translateY={translateY}
				>
					<div className='sheet-content'>
						<Conditional if={header}>
							<div
								{...(!dragEnabled ? eventHandlers : {})}
								className='content-header'
							>
								{header}
							</div>
						</Conditional>

						{children}
					</div>
				</Sheet>
			</Overlay>
		);
	},
);

BottomSheet.displayName = 'Bottom Sheet';

export const DraggableBottomSheet = memo(BottomSheet);
