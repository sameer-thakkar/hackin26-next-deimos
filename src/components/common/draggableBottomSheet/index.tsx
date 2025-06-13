import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import Conditional from '../conditional';

import { GrabBar, GrabIndicator, Overlay, Sheet } from './styles';
import type { BottomSheetProps } from './types';

const BottomSheet = ({
	children,
	sheetHeight = '80%',
	dragLimit = 100,
	onCloseCompletion,
	enableDrag,
	header,
	hidePill = false,
}: BottomSheetProps) => {
	const [isDragging, setIsDragging] = useState(false);
	const [translateY, setTranslateY] = useState(1000);
	const [overlayOpacity, setOverlayOpacity] = useState(0);
	const [dragEnabled, setDragEnabled] = useState(false);
	const lastTouchY = useRef(0);
	const [mounted, setMounted] = useState(false);

	useBodyScrollLock(true);

	useEffect(() => {
		setMounted(true);
		return () => setMounted(false);
	}, []);

	useEffect(() => {
		if (mounted) {
			setTimeout(() => {
				setOverlayOpacity(1);
				setTranslateY(0);
			}, 0);
		}
	}, [mounted]);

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

	const handleDragStart = useCallback(
		(e: any) => {
			if (!dragEnabled) return;
			setIsDragging(true);
			lastTouchY.current = e.clientY || e.touches?.[0]?.clientY || 0;
		},
		[dragEnabled],
	);

	const handleDragMove = useCallback(
		(e: any) => {
			if (!isDragging) return;
			const currentY = e.clientY || e.touches?.[0]?.clientY || 0;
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

	const bottomSheetContent = (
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
				$hidePill={hidePill}
				$translateY={translateY}
			>
				{!hidePill ? (
					<GrabBar>
						<GrabIndicator />
					</GrabBar>
				) : null}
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

	if (!mounted) return null;

	return createPortal(bottomSheetContent, document.body);
};

export const DraggableBottomSheet = memo(BottomSheet);
