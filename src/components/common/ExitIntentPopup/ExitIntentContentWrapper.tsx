import type { ReactElement } from 'react';
import React, {
	cloneElement,
	isValidElement,
	useEffect,
	useState,
} from 'react';

import { DraggableBottomSheet } from '@headout/espeon/components/common/DraggableBottomSheet';

import Modal from 'Components/common/modal';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

import dropBannerStyle from '../AppDrops/styles';

// Types
interface IExitIntentContentWrapperProps {
	isOpen: boolean;
	onClose: () => void;
	contentComponent: React.ReactNode;
	mobileComponent?: React.ReactNode;
	trackingEventName?: string;
	trackingProperties?: Record<string, any>;
	bottomSheetProps?: {
		sheetHeight?: string;
		hidePill?: boolean;
		roundedBorder?: boolean;
		[key: string]: any;
	};
}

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
					platformName: isMobile ? 'Mobile' : 'Desktop',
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
			contentClassName={dropBannerStyle.dialogContentBackground}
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
