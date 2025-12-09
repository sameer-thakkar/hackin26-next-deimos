import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { cx } from '@headout/pixie/css';

import { canvasStyles, canvasWrapperStyles } from './styles';

export type ColorCombination = 'default' | 'success' | 'failure';

interface ColorPalette {
	color1: { r: number; g: number; b: number };
	color2: { r: number; g: number; b: number };
}

const ANIMATION_SPEED_INCREMENT = 0.004;
const COLOR_TRANSITION_DURATION_MS = 50;

const COLOR_PALETTES: Record<ColorCombination, ColorPalette> = {
	default: {
		color1: { r: 178, g: 102, b: 255 },
		color2: { r: 255, g: 102, b: 175 },
	},
	success: {
		color1: { r: 73, g: 238, b: 156 },
		color2: { r: 230, g: 255, b: 139 },
	},
	failure: {
		color1: { r: 255, g: 196, b: 176 },
		color2: { r: 255, g: 215, b: 102 },
	},
};

interface AnimatedCanvasBackgroundProps {
	colorCombination?: ColorCombination;
	className?: string;
}

export const AnimatedCanvasBackground = ({
	colorCombination = 'default',
	className,
}: AnimatedCanvasBackgroundProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const animationFrameRef = useRef<number>();
	const timeRef = useRef<number>(0);
	const currentPaletteRef = useRef<ColorPalette>(
		COLOR_PALETTES[colorCombination],
	);
	const isTransitioningRef = useRef(false);
	const transitionProgressRef = useRef<number>(0);
	const [, forceUpdate] = useState({});

	useEffect(() => {
		const newPalette = COLOR_PALETTES[colorCombination];
		const oldPalette = currentPaletteRef.current;

		if (
			newPalette.color1.r === oldPalette.color1.r &&
			newPalette.color1.g === oldPalette.color1.g &&
			newPalette.color1.b === oldPalette.color1.b &&
			newPalette.color2.r === oldPalette.color2.r &&
			newPalette.color2.g === oldPalette.color2.g &&
			newPalette.color2.b === oldPalette.color2.b
		) {
			return;
		}

		isTransitioningRef.current = true;
		transitionProgressRef.current = 0;

		const transitionDuration = COLOR_TRANSITION_DURATION_MS;
		const startTime = Date.now();
		let transitionFrameId: number;

		const transitionAnimation = () => {
			const elapsed = Date.now() - startTime;
			const progress = Math.min(elapsed / transitionDuration, 1);

			currentPaletteRef.current = {
				color1: {
					r: Math.round(
						oldPalette.color1.r +
							(newPalette.color1.r - oldPalette.color1.r) *
								progress,
					),
					g: Math.round(
						oldPalette.color1.g +
							(newPalette.color1.g - oldPalette.color1.g) *
								progress,
					),
					b: Math.round(
						oldPalette.color1.b +
							(newPalette.color1.b - oldPalette.color1.b) *
								progress,
					),
				},
				color2: {
					r: Math.round(
						oldPalette.color2.r +
							(newPalette.color2.r - oldPalette.color2.r) *
								progress,
					),
					g: Math.round(
						oldPalette.color2.g +
							(newPalette.color2.g - oldPalette.color2.g) *
								progress,
					),
					b: Math.round(
						oldPalette.color2.b +
							(newPalette.color2.b - oldPalette.color2.b) *
								progress,
					),
				},
			};
			transitionProgressRef.current = progress;

			if (progress < 1) {
				transitionFrameId = requestAnimationFrame(transitionAnimation);
			} else {
				currentPaletteRef.current = newPalette;
				isTransitioningRef.current = false;
				transitionProgressRef.current = 0;
				forceUpdate({});
			}
		};

		transitionFrameId = requestAnimationFrame(transitionAnimation);

		return () => {
			cancelAnimationFrame(transitionFrameId);
		};
	}, [colorCombination]);

	useLayoutEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const context = canvas.getContext('2d');
		if (!context) return;

		canvas.width = 32;
		canvas.height = 32;

		drawFrame({
			context,
			palette: currentPaletteRef.current,
			time: timeRef.current,
			isTransitioning: isTransitioningRef.current,
			transitionProgress: transitionProgressRef.current,
		});
	}, []);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const context = canvas.getContext('2d');
		if (!context) return;

		canvas.width = 32;
		canvas.height = 32;

		const startAnimation = () => {
			drawFrame({
				context,
				palette: currentPaletteRef.current,
				time: timeRef.current,
				isTransitioning: isTransitioningRef.current,
				transitionProgress: transitionProgressRef.current,
			});
			timeRef.current += ANIMATION_SPEED_INCREMENT;
			animationFrameRef.current =
				window.requestAnimationFrame(startAnimation);
		};

		startAnimation();

		return () => {
			if (animationFrameRef.current) {
				window.cancelAnimationFrame(animationFrameRef.current);
			}
		};
	}, []);

	return (
		<div className={cx(canvasWrapperStyles, className)}>
			<canvas
				ref={canvasRef}
				className={canvasStyles}
				width={32}
				height={32}
			/>
		</div>
	);
};

// Dynamic color functions using current palette
interface DrawFrameParams {
	context: CanvasRenderingContext2D;
	palette: ColorPalette;
	time: number;
	isTransitioning: boolean;
	transitionProgress: number;
}

const drawFrame = ({
	context,
	palette,
	time,
	isTransitioning,
	transitionProgress,
}: DrawFrameParams) => {
	const color = (x: number, y: number, r: number, g: number, b: number) => {
		context.fillStyle = `rgb(${r}, ${g}, ${b})`;
		context.fillRect(x, y, 10, 10);
	};

	const withFlowOffset = (x: number, basePhase: number): number =>
		isTransitioning
			? Math.sin(transitionProgress * Math.PI * 2 + x / 10 + basePhase) *
			  20
			: 0;

	const R = (x: number, y: number) => {
		const flowOffset = withFlowOffset(x, 0);
		return getColorValue(
			x + flowOffset,
			y,
			time,
			palette.color1.r,
			palette.color2.r,
			0,
		);
	};

	const G = (x: number, y: number) => {
		const flowOffset = withFlowOffset(x, Math.PI / 3);
		return getColorValue(
			x + flowOffset,
			y,
			time,
			palette.color1.g,
			palette.color2.g,
			Math.PI / 3,
		);
	};

	const B = (x: number, y: number) => {
		const flowOffset = withFlowOffset(x, (Math.PI * 2) / 3);
		return getColorValue(
			x + flowOffset,
			y,
			time,
			palette.color1.b,
			palette.color2.b,
			(Math.PI * 2) / 3,
		);
	};

	for (let x = 0; x <= 30; x++) {
		for (let y = 0; y <= 30; y++) {
			color(x, y, R(x, y), G(x, y), B(x, y));
		}
	}
};

const getColorValue = (
	x: number,
	y: number,
	time: number,
	baseColor1: number,
	baseColor2: number,
	phase: number = 0,
): number => {
	// Create back-and-forth horizontal motion
	// Math.sin creates natural oscillation: left→right (3s), then right→left (3s)
	// The sine wave naturally reverses direction at peaks
	const oscillatingTime = Math.sin(time / 2) * 3; // Oscillates smoothly between -3 and +3

	// Primary horizontal wave with oscillating direction
	const horizontalWave = Math.sin(x / 5 - oscillatingTime + phase);

	// Secondary vertical variation for depth
	const verticalVariation = Math.cos(y / 8 + phase) * 0.3;

	// Combine patterns - horizontal wave is dominant
	const combinedPattern = horizontalWave + verticalVariation;

	// Interpolate between the two base colors
	const t = (combinedPattern + 1) / 2; // Normalize to 0-1
	return Math.floor(baseColor1 + (baseColor2 - baseColor1) * t);
};
