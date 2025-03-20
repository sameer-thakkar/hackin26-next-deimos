import { useEffect, useRef } from 'react';

import { Box, Button } from '@headout/eevee';
import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';
import { css } from '@headout/pixie/css';

import { CloseSvg } from 'Assets/svg/desktop/close';

import PlatformUtils from 'Utils/platformUtils';

export const ImageViewer = (props: {
	images: string[] | null;
	isOpen: boolean;
	currentIndex: number;
	onClose: () => void;
}) => {
	const {
		images: voucherImages,
		isOpen,
		onClose,
		currentIndex: currentImageIndex,
	} = props;
	const swiperRef = useRef<TSwiperRefActions>(null);
	const isDesktop = PlatformUtils.isDesktop();

	useEffect(() => {
		if (swiperRef.current) {
			swiperRef.current.scrollToSlide?.(currentImageIndex);
		}
	}, [currentImageIndex]);

	return isOpen ? (
		<Box
			position='fixed'
			zIndex={1000}
			display='flex'
			top='0'
			bottom='0'
			left='0'
			right='0'
			justifyContent='center'
			alignItems='center'
			bg='rgba(0, 0, 0, 0.8)'
			p='space.10'
		>
			<Box position='absolute' top='10px' right='10px' zIndex={20}>
				<Button
					as='button'
					btnType='white'
					size='small'
					data-testid='voucher-image-viewer-close-button'
					className={css({
						'&': {
							background: 'rgba(255, 255, 255, 0.3)',
							border: 'none',
							_hover: {
								background: 'rgba(255, 255, 255, 0.5)',
							},
						},
					})}
					onClick={onClose}
					icon={<CloseSvg width={12} height={12} fill={'#fff'} />}
				/>
			</Box>
			<Swiper
				key={voucherImages?.length}
				nextPrevControls='show'
				swiperRef={swiperRef}
				hasRoundedCorners={true}
				isMobile={!isDesktop}
			>
				{(voucherImages || []).map((url, index) => {
					return (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							key={url}
							style={{
								width: 'auto',
								borderRadius: '10px',
								aspectRatio: 'auto',
								margin: '0 auto',
								objectFit: 'contain',
							}}
							src={url}
							alt={`Voucher Location ${index}`}
						/>
					);
				})}
			</Swiper>
		</Box>
	) : (
		<></>
	);
};
