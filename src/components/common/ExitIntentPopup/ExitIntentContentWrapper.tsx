import type { ReactElement } from 'react';
import React, {
	cloneElement,
	isValidElement,
	useEffect,
	useState,
} from 'react';

import Modal from 'Components/common/modal';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { DraggableBottomSheet } from '../draggableBottomSheet';

import { dialogContentBackground } from './styles';
import { type IExitIntentContentWrapperProps } from './types';

export const ExitIntentContentWrapper = ({
	isOpen,
	onClose,
	contentComponent,
	mobileComponent,
	trackingEventName,
	trackingProperties = {},
	bottomSheetProps = {
		sheetHeight: 'auto',
		hidePill: true,
		roundedBorder: true,
	},
}: IExitIntentContentWrapperProps) => {
	const [isVisible, setIsVisible] = useState(false);
	const isMobile = !PlatformUtils.isDesktop();

	useEffect(() => {
		if (isOpen) {
			// Track popup viewed event if tracking props are provided
			if (trackingEventName) {
				trackEvent({
					eventName: trackingEventName,
					[ANALYTICS_PROPERTIES.PLATFORM_NAME]: isMobile
						? 'Mobile'
						: 'Desktop',
					[ANALYTICS_PROPERTIES.QR_CODE_SHOWN]: !isMobile
						? 'TRUE'
						: 'FALSE',
					[ANALYTICS_PROPERTIES.DOWNLOAD_CTA_SHOWN]: isMobile
						? 'TRUE'
						: 'FALSE',
					...trackingProperties,
				});
			}

			// Delay visibility for animation
			setTimeout(() => {
				setIsVisible(true);
			}, 50);
		} else {
			setIsVisible(false);
		}
	}, [isOpen, isMobile, trackingEventName, trackingProperties]);

	const handleClose = () => {
		setIsVisible(false);
		setTimeout(() => {
			onClose();
		}, 300);
	};

	if (isMobile) {
		return isOpen ? (
			<DraggableBottomSheet
				enableDrag={false}
				onCloseCompletion={() => onClose()}
				{...bottomSheetProps}
			>
				{mobileComponent || contentComponent}
			</DraggableBottomSheet>
		) : null;
	}

	return (
		<Modal
			open={isOpen && isVisible}
			onRequestClose={handleClose}
			contentClassName={dialogContentBackground}
		>
			{isValidElement(contentComponent)
				? cloneElement(contentComponent as ReactElement, {
						onClose: handleClose,
						isVisible,
				  })
				: contentComponent}
		</Modal>
	);
};
