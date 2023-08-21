import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import Copy from 'Assets/svg/copy';
import DoubleChevron from 'Assets/svg/doubleChevron';
import Tick from 'Assets/svg/tick';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { trackEvent } from 'Utils/analytics';
import {
	getAppOnlyPopupStateFromLocalStore,
	storeAppOnlyPopupState,
} from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { TDiscountData } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';
import Image from '../image';
import Drawer, { GlobalModalStyles } from '../sideDrawer';

import {
	StyledBookAppBtn,
	StyledBtnHeading,
	StyledCloseBtn,
	StyledContentContainer,
	StyledCouponCodeField,
	StyledPopupBar,
	StyledPopupDrawerContainer,
	StyledQRCodeContainer,
} from './style';

const bottomRightPosition = {
	right: '9.3rem',
	bottom: '0',
};

export const PopupDrawer = ({
	discountData,
}: {
	discountData: TDiscountData;
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const isMobile = !PlatformUtils.isDesktop();
	const drawerRef = useRef<HTMLDivElement>(null);
	useCaptureClickOutside(
		drawerRef,
		() => (isMobile ? toggleIsOpen(false) : false),
		[],
		{
			onTouchEvent: true,
		},
	);

	useEffect(() => {
		const isPopupClosed = getAppOnlyPopupStateFromLocalStore(
			discountData.id,
		);
		if (isPopupClosed !== undefined) {
			//closed popup previously
			toggleIsOpen(!isPopupClosed);
		} else {
			//first time
			toggleIsOpen(true);
		}
	}, [discountData.id]);

	const toggleDrawer = () => {
		if (isOpen) {
			storeAppOnlyPopupState(discountData.id, { closed: true });
		} else {
			storeAppOnlyPopupState(discountData.id, { closed: false });
		}
		toggleIsOpen(!isOpen);
	};

	const toggleIsOpen = (popupState: boolean) => {
		setIsOpen(popupState);
		sendPopupEvent(popupState);
	};

	const sendPopupEvent = (popupViewed: boolean) => {
		trackEvent({
			eventName: popupViewed
				? ANALYTICS_EVENTS.APP_DISCOUNT.POPUP_VIEWED
				: ANALYTICS_EVENTS.APP_DISCOUNT.POPUP_CLOSED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]:
				ANALYTICS_PROPERTIES.APP_ONLY_DISCOUNT,
			[ANALYTICS_PROPERTIES.APP_ONLY_DISCOUNT]:
				discountData.discountInPercentage,
			[ANALYTICS_PROPERTIES.PROMOCODE_DISPLAYED]: discountData.couponCode,
		});
	};
	const sendPopupCTAClickEvent = (ctaType: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.APP_DISCOUNT.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: ctaType,
			[ANALYTICS_PROPERTIES.APP_ONLY_DISCOUNT]:
				discountData.discountInPercentage,
			[ANALYTICS_PROPERTIES.PROMOCODE_DISPLAYED]: discountData.couponCode,
		});
	};

	return (
		<>
			<GlobalModalStyles />
			<Drawer
				isOpen={!isOpen}
				position={isMobile ? 'bottom' : bottomRightPosition}
				customZIndex={isMobile ? 96 : 100}
				customTransition={'btt'}
				fullWidth={isMobile}
				focusTrap={false}
				backdrop={false}
				key={'popup-bar'}
				removeWhenClosed={false}
			>
				<StyledPopupBar className='popup-bar' onClick={toggleDrawer}>
					<div className='popup-bar-container'>
						<StyledBtnHeading>
							{strings.MINIMUM_10_OFF}
						</StyledBtnHeading>
						<StyledCloseBtn className='toggle-button bottom-bar'>
							<Conditional if={!isMobile}>
								<span className='read-more'>
									{strings.READ_MORE}
								</span>
							</Conditional>
							<DoubleChevron
								style={{
									transform: isOpen
										? 'rotate(0)'
										: 'rotate(180deg)',
								}}
							/>
						</StyledCloseBtn>
					</div>
				</StyledPopupBar>
			</Drawer>
			<Drawer
				isOpen={isOpen}
				position={isMobile ? 'bottom' : bottomRightPosition}
				customTransition={'btt'}
				customZIndex={isMobile ? 96 : 100}
				fullWidth={isMobile}
				focusTrap={false}
				backdrop={false}
				key={'popup-drawer'}
				removeWhenClosed={false}
				ref={drawerRef}
			>
				<StyledPopupDrawerContainer>
					<div className='container'>
						<StyledContentContainer>
							<div className='book-heading'>
								{strings.MINIMUM_10_OFF}
							</div>
							<div className='coupon-field-container'>
								<div className='book-subheading'>
									{strings.USE_COUPON_CODE}
								</div>
								<CouponCodeField
									couponCode={discountData.couponCode}
									isMobile={isMobile}
									onClickEvent={() =>
										sendPopupCTAClickEvent(
											'Copy Coupon Code',
										)
									}
								/>
							</div>
							<Conditional if={isMobile}>
								<StyledBookAppBtn
									onClick={() =>
										sendPopupCTAClickEvent('Book In App')
									}
								>
									<Link
										prefetch={false}
										href={discountData.deepLinkMweb}
										passHref
									>
										<span className='block'>
											{strings.BOOK_IN_APP}
										</span>
									</Link>
								</StyledBookAppBtn>
							</Conditional>
						</StyledContentContainer>
						<Conditional if={!isMobile}>
							<StyledQRCodeContainer>
								<span className='scan-me'>
									{strings.SCAN_ME}
								</span>
								<Image
									className='qr-code'
									src={discountData.qrLink}
									width={116}
									height={116}
									alt={'scan the qr code'}
								/>
							</StyledQRCodeContainer>
						</Conditional>
						<StyledCloseBtn
							className='drawer-close-button'
							onClick={toggleDrawer}
						>
							<DoubleChevron
								style={{
									transform: isOpen
										? 'rotate(0)'
										: 'rotate(180deg)',
								}}
							/>
						</StyledCloseBtn>
					</div>
				</StyledPopupDrawerContainer>
			</Drawer>
		</>
	);
};

const CouponCodeField = ({
	couponCode,
	isMobile,
	onClickEvent,
}: {
	couponCode: string;
	isMobile: boolean;
	onClickEvent: () => void;
}) => {
	const [isCopied, setIsCopied] = useState(false);

	const handleCopyClick = () => {
		navigator.clipboard.writeText(couponCode);
		setIsCopied(true);
		onClickEvent?.();
		setTimeout(() => setIsCopied(false), 3000);
	};

	return (
		<StyledCouponCodeField>
			<div className='coupon-code-field'>{couponCode}</div>
			<button className='copy-btn' onClick={handleCopyClick}>
				{isMobile && isCopied ? (
					<Tick color={colors.WHITE} />
				) : (
					<Copy />
				)}
				<Conditional if={!isMobile}>
					{isCopied ? strings.COPIED : strings.COPY}
				</Conditional>
			</button>
		</StyledCouponCodeField>
	);
};
