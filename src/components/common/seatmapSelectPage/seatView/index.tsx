import React, {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';

import { Box, Icon, Text } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import { Swiper } from '@headout/espeon/components/common/CustomSwiper';
import { Image } from '@headout/espeon/components/common/Image';
import { Modal } from '@headout/espeon/components/common/Modal';
import ChevronCircleLeft from '@headout/onix/web/ui/chevron/fill/ChevronCircleLeftFilled';
import ChevronCircleRight from '@headout/onix/web/ui/chevron/fill/ChevronCircleRightFilled';
import SvgCross from '@headout/onix/web/ui/cross/Cross';
import AlertTriangle from '@headout/onix/web/ui/stroke/AlertTriangle';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DraggableBottomSheet } from 'Components/common/draggableBottomSheet';

import Reset from 'Assets/svg/reset';
import { ZoomIn, ZoomOut } from 'Assets/svg/selectScreen';

import { trackEvent } from 'Utils/analytics';
import { getImgixUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

// Types and Interfaces
interface SeatData {
	seatSection: string;
	seatRow: string;
	seatNumber: string;
	id: string;
}

interface SeatViewDetails {
	row: string;
	seat: string;
	section: string;
	idx: number;
}

interface SeatViewProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	seatViewDetails: any | null;
	totalSeats: number;
	selectedSeats: SeatData[];
	isSingleSeat?: boolean;
}

interface ZoomableImageProps {
	seat: any;
	index: number;
	isZoomed: boolean;
	onZoomChange: (isZoomed: boolean) => void;
	onRefSet: (ref: any, index: number) => void;
	isSingleSeat?: boolean;
}

// Constants
const ZOOM_CONFIG = {
	initialScale: 1,
	minScale: 1,
	maxScale: 4,
	wheelStep: 0.1,
	wheelSmoothStep: 0.003, // Ultra-smooth step for wheel zoom (like native devices)
	pinchStep: 0.05, // Even smaller pinch step for ultra-smooth pinch zoom
	doubleClickStep: 0.7,
	swipeInitDelay: 100,
} as const;

const DIMENSIONS = {
	slideHeight: '234px',
	headerPadding: '18px 16px 14px 16px',
	headerHeight: '56px',
	iconSize: 16,
	navigationIconSize: 26,
	separatorWidth: '16px',
	separatorHeight: '1px',
} as const;

const S3_BASE_URL = 'https://cdn-imgix-open.headout.com/seatViews/3023';

const headerStyles = css({
	width: '100%',
	padding: DIMENSIONS.headerPadding,
	background: '#FFFFFF1F',
	color: 'semantic.text.white',
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	zIndex: 10000,
	position: 'relative',
	borderTopRadius: '16px',
});

const contentContainerStyles = css({
	width: '100%',
	height: '100%',
	background: 'black',
	position: 'absolute',
	borderTopRadius: '16px',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	paddingTop: DIMENSIONS.headerHeight,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

const swiperContainerStyles = css({
	width: '100%',
});

const slideContainerStyles = (isDesktop: boolean) =>
	css({
		width: '100%',
		height: isDesktop ? '100%' : DIMENSIONS.slideHeight,
	});

const navigationContainerStyles = css({
	width: '100%',
	display: 'flex',
	gap: '24px',
	marginTop: '12px',
	alignItems: 'center',
	justifyContent: 'center',
});

const seatInfoContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	width: '200px',
});

const seatDetailsContainerStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: '1px',
	marginTop: '4px',
});

const seatCountStyles = css({
	opacity: 0.8,
});

const separatorStyles = css({
	border: '1.29px solid transparent',
	borderImageSource:
		'linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.61) 48.08%, rgba(255, 255, 255, 0) 100%)',
	borderImageSlice: 1,
	height: DIMENSIONS.separatorHeight,
	width: DIMENSIONS.separatorWidth,
	transform: 'rotate(90deg)',
	marginTop: '2px',
});

const imageContainerStyles = css({
	width: '100%',
	height: '100%',
	overflow: 'hidden',
});

const imageStyles = css({
	width: '100%',
	height: '100%',
	objectFit: 'cover',
	userSelect: 'none',
});

const skeletonStyles = css({
	width: '100%',
	height: '100%',
	background: 'linear-gradient(90deg, #2a2a2a 25%, #404040 50%, #2a2a2a 75%)',
	backgroundSize: '200% 100%',
	animation: 'shimmer 1.5s infinite',
	position: 'relative',
	overflow: 'hidden',
});

const skeletonShineStyles = css({
	position: 'absolute',
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	background:
		'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%)',
	animation: 'shimmer 2s infinite',
});

const fallbackContainerStyles = css({
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	background: '#1a1a1a',
	borderRadius: '8px',
	color: 'white',
	gap: '16px',
});

const fallbackIconStyles = css({
	width: '64px',
	height: '64px',
	opacity: 0.6,
});

const fallbackTextStyles = css({
	textAlign: 'center',
});

const fallbackSubTextStyles = css({
	textAlign: 'center',
	opacity: 0.6,
});

// Skeleton Loader Component
const ImageSkeleton = React.memo(() => (
	<Box className={skeletonStyles}>
		<Box className={skeletonShineStyles} />
	</Box>
));

ImageSkeleton.displayName = 'ImageSkeleton';

// Fallback Image Component
const FallbackImage = React.memo<{ seat: any }>(({ seat }) => (
	<Box className={fallbackContainerStyles}>
		<Icon
			svg={AlertTriangle}
			className={fallbackIconStyles}
			color='white'
		/>
		<Box className={fallbackTextStyles}>
			<Text textStyle='ui.label.large' color='white'>
				Image not available
			</Text>
		</Box>
		<Box className={fallbackSubTextStyles}>
			<Text textStyle='ui.label.medium' color='white'>
				{seat.seatRow}-{seat.seatNumber} • {seat.seatSection}
			</Text>
		</Box>
	</Box>
));

FallbackImage.displayName = 'FallbackImage';

// Sub-components
const ZoomableImage = React.memo<ZoomableImageProps>(
	({ seat, index, isZoomed, onZoomChange, onRefSet }) => {
		const [imageState, setImageState] = useState<
			'loading' | 'loaded' | 'error'
		>('loading');

		const imageUrl = useMemo(() => {
			const url = `${S3_BASE_URL}/${seat.seatSection
				?.toLowerCase()
				.replace(
					/\s+/g,
					'',
				)}_${seat.seatRow?.toLowerCase()}${seat.seatNumber?.toLowerCase()}.jpg`;
			return getImgixUrl({
				url,
				width: 600,
				height: 375,
				quality: 0.2,
			});
		}, [seat.seatSection, seat.seatRow, seat.seatNumber]);

		// Check if image URL is valid and handle errors
		useEffect(() => {
			if (imageUrl) {
				// Test if image loads successfully
				const img = new window.Image();
				img.onload = () => {
					setImageState('loaded');
				};
				img.onerror = () => {
					setImageState('error');
				};
				img.src = imageUrl;
			}
		}, [imageUrl]);

		const handleZoomOrPan = useCallback(
			(ref: any) => {
				onZoomChange(ref.state.scale > ZOOM_CONFIG.minScale);
			},
			[onZoomChange],
		);

		const wrapperStyle = useMemo(
			() => ({
				width: '100%',
				height: '100%',
				cursor: isZoomed ? 'grab' : 'default',
				// Smooth zoom wrapper properties
				overflow: 'hidden',
				position: 'relative' as const,
				// Hardware acceleration
				transform: 'translateZ(0)',
				// Ensure proper touch handling for mobile
				touchAction: 'none',
			}),
			[isZoomed],
		);

		const contentStyle = useMemo(
			() => ({
				width: '100%',
				height: '100%',
				// Hardware acceleration for smooth zoom
				transform: 'translateZ(0)',
				WebkitFontSmoothing: 'subpixel-antialiased' as const,
				backfaceVisibility: 'hidden' as const,
				willChange: 'transform' as const,
			}),
			[],
		);

		// Reset image state when seat changes
		useEffect(() => {
			setImageState('loading');
		}, [seat.id]);

		const renderContent = () => {
			if (imageState === 'loading') {
				return <ImageSkeleton />;
			}

			if (imageState === 'error') {
				return <FallbackImage seat={seat} />;
			}

			return (
				<Box className={imageContainerStyles}>
					<Image
						url={imageUrl}
						alt={`View from seat ${seat.seatRow}-${seat.seatNumber}`}
						className={imageStyles}
					/>
					{/* <Conditional if={PlatformUtils.isDesktop()}>
						<Text
							className={css({
								position: 'absolute',
								bottom: '0',
								right: '0',
								color: 'semantic.text.grey.3',
								textStyle: 'ui.label.small',
								zIndex: 10,
								width: '100%',
								padding: '12px',
								textAlign: 'right',
								background:
									'linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(0, 0, 0, 0.6) 100%)',
							})}
						>
							{
								strings.VIEW_FROM_SEATS
									.VIEW_FROM_SEATS_AI_GENERATED_IMAGE
							}
						</Text>
					</Conditional> */}
				</Box>
			);
		};

		return (
			<Box className={slideContainerStyles(PlatformUtils.isDesktop())}>
				<TransformWrapper
					ref={(ref: any) => {
						// Ensure ref is set immediately when available
						if (ref) {
							onRefSet(ref, index);
						}
					}}
					initialScale={ZOOM_CONFIG.initialScale}
					minScale={ZOOM_CONFIG.minScale}
					maxScale={ZOOM_CONFIG.maxScale}
					centerOnInit
					onInit={(ref: any) => {
						// Ensure ref is set when component is fully initialized
						if (ref) {
							// Small delay to ensure all methods are available
							requestAnimationFrame(() => {
								onRefSet(ref, index);
							});
						}
					}}
					wheel={{
						step: ZOOM_CONFIG.wheelStep,
						smoothStep: ZOOM_CONFIG.wheelSmoothStep, // Enables smooth wheel zoom
						wheelDisabled: false,
						touchPadDisabled: false,
					}}
					pinch={{
						step: ZOOM_CONFIG.pinchStep,
						disabled: false,
					}}
					doubleClick={{
						step: ZOOM_CONFIG.doubleClickStep,
						mode: 'toggle',
						disabled: false,
					}}
					panning={{
						velocityDisabled: true,
						lockAxisX: !isZoomed, // Lock horizontal panning when not zoomed
						lockAxisY: !isZoomed, // Lock vertical panning when not zoomed
						disabled: !isZoomed, // Completely disable panning when not zoomed
					}}
					onZoom={handleZoomOrPan}
					onPanning={handleZoomOrPan}
					disablePadding
					// Smooth zoom configuration
					limitToBounds={true}
					centerZoomedOut={true}
				>
					<TransformComponent
						wrapperStyle={wrapperStyle}
						contentStyle={contentStyle}
					>
						{renderContent()}
					</TransformComponent>
				</TransformWrapper>
			</Box>
		);
	},
);

ZoomableImage.displayName = 'ZoomableImage';

const SeatViewHeader = React.memo<{ onClose: () => void }>(({ onClose }) => (
	<Box className={headerStyles}>
		<Text textStyle='heading.regular'>View from seat</Text>
		<Icon
			svg={SvgCross}
			height={DIMENSIONS.iconSize}
			width={DIMENSIONS.iconSize}
			onClick={onClose}
		/>
	</Box>
));

SeatViewHeader.displayName = 'SeatViewHeader';

const NavigationControls = React.memo<{
	slideIndex: number;
	totalSeats: number;
	selectedSeats: SeatData[];
	onPrevSlide: () => void;
	onNextSlide: () => void;
}>(({ slideIndex, totalSeats, selectedSeats, onPrevSlide, onNextSlide }) => {
	const currentSeat = selectedSeats[slideIndex];
	const isFirstSlide = slideIndex === 0;
	const isLastSlide = slideIndex === totalSeats - 1;

	return (
		<>
			<Box className={navigationContainerStyles}>
				<Conditional if={totalSeats > 1}>
					<Icon
						color={
							isFirstSlide
								? 'semantic.text.white.disabled'
								: 'white'
						}
						height={DIMENSIONS.navigationIconSize}
						width={DIMENSIONS.navigationIconSize}
						svg={ChevronCircleLeft}
						cursor='pointer'
						onClick={onPrevSlide}
					/>
				</Conditional>

				<Box className={seatInfoContainerStyles}>
					{totalSeats === 1 ? (
						<Text
							textStyle={
								PlatformUtils.isDesktop()
									? 'ui.label.large'
									: 'ui.label.medium'
							}
							color='semantic.text.white'
							className={seatCountStyles}
						>
							{strings.VIEW_FROM_SEATS.VIEW_FROM_SEAT}
						</Text>
					) : (
						<Text
							textStyle={
								PlatformUtils.isDesktop()
									? 'ui.label.large'
									: 'ui.label.medium'
							}
							color='semantic.text.white'
							className={seatCountStyles}
						>
							{strings.formatString(
								strings.VIEW_FROM_SEATS.SEAT_NAVIGATION,
								slideIndex + 1,
								totalSeats,
							)}
						</Text>
					)}

					<Box className={seatDetailsContainerStyles}>
						<Text
							color='semantic.text.white'
							textStyle={
								PlatformUtils.isDesktop()
									? 'heading.medium'
									: 'heading.regular'
							}
						>
							{currentSeat?.seatRow}-{currentSeat?.seatNumber}
						</Text>

						<Box className={separatorStyles} />

						<Text
							color='semantic.text.white'
							textStyle={
								PlatformUtils.isDesktop()
									? 'heading.medium'
									: 'heading.regular'
							}
						>
							{currentSeat?.seatSection}
						</Text>
					</Box>
				</Box>

				<Conditional if={totalSeats > 1}>
					<Icon
						color={
							isLastSlide
								? 'semantic.text.white.disabled'
								: 'white'
						}
						height={DIMENSIONS.navigationIconSize}
						width={DIMENSIONS.navigationIconSize}
						svg={ChevronCircleRight}
						onClick={onNextSlide}
						cursor='pointer'
					/>
				</Conditional>
			</Box>
			{/* <Conditional if={!PlatformUtils.isDesktop()}>
				<Text
					className={css({
						color: 'semantic.text.grey.3',
						textStyle: 'ui.label.small',
						zIndex: 10,
						width: '100vw',
						padding: 'space.12',
						marginTop: 'space.8',
						textAlign: 'center !important',
					})}
				>
					{strings.VIEW_FROM_SEATS.VIEW_FROM_SEATS_AI_GENERATED_IMAGE}
				</Text>
			</Conditional> */}
		</>
	);
});

NavigationControls.displayName = 'NavigationControls';

const ZoomControls = ({
	transformRef,
	onZoomChange,
}: {
	transformRef: any;
	onZoomChange: (isZoomed: boolean) => void;
}) => {
	const handleZoomIn = () => {
		if (
			transformRef &&
			transformRef.zoomIn &&
			typeof transformRef.zoomIn === 'function'
		) {
			transformRef.zoomIn(0.5);
			// Immediately update zoom state since zoomIn will trigger onZoom callback
			onZoomChange(true);
			trackEvent({
				eventName: 'View From Seats Swipesheet Zoom In Clicked',
			});
		}
	};

	const handleZoomOut = () => {
		if (
			transformRef &&
			transformRef.zoomOut &&
			typeof transformRef.zoomOut === 'function'
		) {
			transformRef.zoomOut(0.5);
			// Check if we're at minimum scale after zoom out
			const currentScale = transformRef.state?.scale || 1;
			if (currentScale <= ZOOM_CONFIG.minScale) {
				onZoomChange(false);
			}
			trackEvent({
				eventName: 'View From Seats Swipesheet Zoom Out Clicked',
			});
		}
	};

	const handleResetZoom = () => {
		if (
			transformRef &&
			transformRef.resetTransform &&
			typeof transformRef.resetTransform === 'function'
		) {
			transformRef.resetTransform(0);
			// Reset always goes to minimum scale
			onZoomChange(false);
			trackEvent({
				eventName: 'View From Seats Swipesheet Reset Zoom Clicked',
			});
		}
	};

	return (
		<Box
			className={css({
				position: 'absolute',
				top: '16px',
				right: '16px',
				display: 'flex',
				flexDirection: 'column',
				gap: '8px',
				zIndex: 1000,
			})}
		>
			<Box
				className={css({
					width: '24px',
					height: '24px',
					background: 'rgba(255, 255, 255, 0.9)',
					borderRadius: 'radius.4',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					cursor: 'pointer',
					transition: 'all 0.2s ease-in-out',
					'&:hover': {
						background: 'rgba(255, 255, 255, 1)',
						transform: 'scale(1.05)',
					},
				})}
				onClick={handleZoomIn}
				title='Zoom In'
			>
				<Icon height={16} width={16} svg={ZoomIn} />
			</Box>
			<Box
				className={css({
					width: '24px',
					height: '24px',
					background: 'rgba(255, 255, 255, 0.9)',
					borderRadius: 'radius.4',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					cursor: 'pointer',
					transition: 'all 0.2s ease-in-out',
					'&:hover': {
						background: 'rgba(255, 255, 255, 1)',
						transform: 'scale(1.05)',
					},
				})}
				onClick={handleZoomOut}
				title='Zoom Out'
			>
				<Icon height={16} width={16} svg={ZoomOut} />
			</Box>
			<Box
				className={css({
					width: '24px',
					height: '24px',
					background: 'rgba(255, 255, 255, 0.9)',
					borderRadius: 'radius.4',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					cursor: 'pointer',
					transition: 'all 0.2s ease-in-out',
					'&:hover': {
						background: 'rgba(255, 255, 255, 1)',
						transform: 'scale(1.05)',
					},
				})}
				onClick={handleResetZoom}
				title='Reset Zoom'
			>
				<Icon height={16} width={16} svg={Reset} />
			</Box>
		</Box>
	);
};

// Main Component
export const SeatView = memo<SeatViewProps>(
	({
		open,
		setOpen,
		seatViewDetails,
		totalSeats: _totalSeats,
		selectedSeats,
		isSingleSeat,
	}) => {
		const swiperRef = useRef<TSwiperRefActions | null>(null);
		const transformRefs = useRef<Map<number, any>>(new Map());
		const modalRef = useRef<HTMLDivElement | null>(null);

		const [slideIndex, setSlideIndex] = useState(seatViewDetails?.idx ?? 0);
		const [isZoomed, setIsZoomed] = useState(false);
		const [refsReady, setRefsReady] = useState(false);

		// Memoized handlers
		const handleClose = useCallback(() => {
			trackEvent({
				eventName: 'Select Page Drawer Closed',
				drawerType: 'View from seats',
			});
			setOpen(false);
		}, [setOpen]);

		const handleSlideChange = useCallback(
			({ index }: { index?: number }) => {
				if (index !== undefined) {
					setSlideIndex(index);
				}
			},
			[],
		);

		const handlePrevSlide = useCallback(() => {
			trackEvent({
				eventName: 'View From Seats Swipesheet Chevron Clicked',
			});
			swiperRef.current?.prevSlide();
		}, []);

		const handleNextSlide = useCallback(() => {
			trackEvent({
				eventName: 'View From Seats Swipesheet Chevron Clicked',
			});
			swiperRef.current?.nextSlide();
		}, []);

		const handleZoomChange = useCallback((zoomState: boolean) => {
			setIsZoomed(zoomState);
			trackEvent({
				eventName: 'View From Seats Swipesheet Zoomed',
			});
		}, []);

		const handleRefSet = useCallback(
			(ref: any, index: number) => {
				if (ref && ref.zoomIn && ref.zoomOut && ref.resetTransform) {
					transformRefs.current.set(index, ref);
					// Check if we have a ref for the current slide
					if (index === slideIndex) {
						setRefsReady(true);
					}
				} else {
					transformRefs.current.delete(index);
					// If we deleted the ref for current slide, mark as not ready
					if (index === slideIndex) {
						setRefsReady(false);
					}
				}
			},
			[slideIndex],
		);

		// Initialize swiper position when opened
		useEffect(() => {
			if (open && seatViewDetails?.idx !== undefined) {
				const timer = setTimeout(() => {
					swiperRef.current?.scrollToSlide?.(seatViewDetails.idx);
				}, ZOOM_CONFIG.swipeInitDelay);

				return () => clearTimeout(timer);
			}
		}, [open, seatViewDetails?.idx]);

		// Focus management for keyboard navigation
		useEffect(() => {
			if (open && modalRef.current) {
				// Focus the modal container to enable keyboard events
				modalRef.current.focus();
			}
		}, [open]);

		// Ensure refs are ready after component opens
		useEffect(() => {
			if (open) {
				// Reset refsReady state when opening
				setRefsReady(false);

				// Check for existing refs after a short delay
				const timer = setTimeout(() => {
					const currentRef = transformRefs.current.get(slideIndex);
					if (
						currentRef &&
						currentRef.zoomIn &&
						currentRef.zoomOut &&
						currentRef.resetTransform
					) {
						setRefsReady(true);
					}
				}, 100);

				return () => clearTimeout(timer);
			}
		}, [open, slideIndex]);

		// Reset zoom for non-active slides and update refsReady state
		useEffect(() => {
			transformRefs.current.forEach((ref, index) => {
				if (ref && index !== slideIndex) {
					ref.resetTransform(0);
				}
			});

			// Check if we have a ref for the current slide
			const currentRef = transformRefs.current.get(slideIndex);
			setRefsReady(
				!!(
					currentRef &&
					currentRef.zoomIn &&
					currentRef.zoomOut &&
					currentRef.resetTransform
				),
			);
		}, [slideIndex]);

		// Keyboard navigation
		useEffect(() => {
			const handleKeyDown = (event: KeyboardEvent) => {
				// Only handle keyboard events when the modal is open
				if (!open) return;

				// Prevent default behavior for arrow keys
				if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
					event.preventDefault();
				}

				// Navigate based on arrow key pressed
				if (event.key === 'ArrowLeft') {
					handlePrevSlide();
				} else if (event.key === 'ArrowRight') {
					handleNextSlide();
				}
			};

			// Add event listener when component mounts or when open state changes
			if (open) {
				document.addEventListener('keydown', handleKeyDown);
			}

			// Cleanup event listener
			return () => {
				document.removeEventListener('keydown', handleKeyDown);
			};
		}, [open, handlePrevSlide, handleNextSlide]);

		// Cleanup refs when component unmounts
		useEffect(() => {
			return () => {
				transformRefs.current.clear();
			};
		}, []);

		// Filter unique seats based on seat numbers to avoid duplicate images
		const uniqueSeats = useMemo(() => {
			if (!selectedSeats?.length) return [];

			const seen = new Set<string>();
			return selectedSeats.filter(seat => {
				const seatKey = `${seat.seatSection}-${seat.seatRow}-${seat.seatNumber}`;
				if (seen.has(seatKey)) {
					return false;
				}
				seen.add(seatKey);
				return true;
			});
		}, [selectedSeats]);

		const slides = useMemo(
			() =>
				uniqueSeats?.map((seat, index) => (
					<ZoomableImage
						key={`${seat.id}-${index}`}
						seat={seat}
						index={index}
						isZoomed={isZoomed}
						onZoomChange={handleZoomChange}
						onRefSet={handleRefSet}
						isSingleSeat={isSingleSeat}
					/>
				)) ?? [],
			[
				uniqueSeats,
				isZoomed,
				handleZoomChange,
				handleRefSet,
				isSingleSeat,
			],
		);

		if (!selectedSeats?.length || !uniqueSeats?.length) {
			return null;
		}

		return (
			<>
				<Conditional if={open && !PlatformUtils.isDesktop()}>
					<DraggableBottomSheet
						onCloseCompletion={handleClose}
						hidePill
						enableDrag={true}
						header={<SeatViewHeader onClose={handleClose} />}
					>
						<Box className={contentContainerStyles}>
							<Box className={swiperContainerStyles}>
								<Swiper
									slideWidth='100vw'
									slidesToShow={1}
									slidesToScrollBy={1}
									isMobile
									swiperRef={swiperRef}
									onSlideChanged={handleSlideChange}
								>
									{slides}
								</Swiper>

								<NavigationControls
									slideIndex={slideIndex}
									totalSeats={uniqueSeats.length}
									selectedSeats={uniqueSeats}
									onPrevSlide={handlePrevSlide}
									onNextSlide={handleNextSlide}
								/>
							</Box>
						</Box>
					</DraggableBottomSheet>
				</Conditional>

				<Conditional if={open && PlatformUtils.isDesktop()}>
					<Modal
						closeOnBackdropClick
						initialOpen
						onClose={handleClose}
						zIndex={1000}
						bodyClassName={css({
							background: 'transparent',
							padding: '0px',
							overflow: 'hidden !important',
						})}
						contentClassName={css({
							background: 'transparent',
							padding: '0px',
							borderRadius: '0 !important',
							overflow: 'hidden',
						})}
						backdropClassName={css({
							background: 'rgba(0, 0, 0, 0.9) !important',
						})}
					>
						<Conditional if={PlatformUtils.isDesktop()}>
							<Box
								className={css({
									display: 'flex',
									justifyContent: 'flex-end',
									marginBottom: '12px',
								})}
							>
								<Box
									className={css({
										width: '32px',
										height: '32px',
										background: 'rgba(255, 255, 255, 0.3)',
										borderRadius: 'radius.4',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										cursor: 'pointer',
										transition: 'all 0.2s ease-in-out',
									})}
									onClick={handleClose}
								>
									<Icon
										height={16}
										width={16}
										color='white'
										svg={SvgCross}
									/>
								</Box>
							</Box>
						</Conditional>

						<div
							ref={modalRef}
							className={css({
								width: '800px',
								height: '500px',
								background: 'black',
								border: '1px solid rgba(255, 255, 255, 1)',
								overflow: 'hidden',
								borderRadius: '10px',
								position: 'relative',
								outline: 'none', // Remove focus outline
							})}
							tabIndex={-1} // Make it focusable for keyboard events
						>
							<Conditional if={!isSingleSeat}>
								<Swiper
									slidesToShow={1}
									slidesToScrollBy={1}
									isMobile
									swiperRef={swiperRef}
									onSlideChanged={handleSlideChange}
								>
									{slides}
								</Swiper>
							</Conditional>
							<Conditional if={isSingleSeat}>
								<Box
									className={css({
										width: '100%',
										height: '100%',
									})}
								>
									{slides}
								</Box>
							</Conditional>

							{PlatformUtils.isDesktop() && refsReady && (
								<ZoomControls
									transformRef={transformRefs.current.get(
										slideIndex,
									)}
									onZoomChange={handleZoomChange}
								/>
							)}
						</div>
						<NavigationControls
							slideIndex={slideIndex}
							totalSeats={uniqueSeats.length}
							selectedSeats={uniqueSeats}
							onPrevSlide={handlePrevSlide}
							onNextSlide={handleNextSlide}
						/>
					</Modal>
				</Conditional>
			</>
		);
	},
);

SeatView.displayName = 'SeatView';
