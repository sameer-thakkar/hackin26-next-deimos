import React, { useLayoutEffect } from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { Image } from '@headout/espeon/components/common/Image';
import { css, cx } from '@headout/pixie/css';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useRive } from 'Hooks/useRive';

import { strings } from 'Constants/strings';

import {
	CITY_WISE_LABELS,
	DEFAULT_PRICE,
	DROPS_IMAGE_URLS,
	DROPS_RIVE_URI,
} from '../../constants';
import { type TExitIntentDialogContentProps } from '../../types';
import { setRiveExperienceNames } from '../../utils';
import { DiscountTag } from '../DiscountTag';
import { DownloadAppNudge } from '../DownloadAppNudge';

import {
	dialogCloseButton,
	dialogFlexDisplay,
	dialogGradientTopSection,
	dialogPopupContainer,
	dialogPopupContent,
	dialogPopupHidden,
	dialogPopupVisible,
	dialogRiveContainer,
	DWEB_LEFT_BOTTOM_SECTION_BG,
	DWEB_RIGHT_SECTION_BG,
	textTitleStyle,
} from './styles';

const ExitIntentDialogContent = ({
	onClose,
	isVisible = true,
	cityCode,
}: TExitIntentDialogContentProps) => {
	const { RiveComponent, isLoading, isError, rive } = useRive({
		src: DROPS_RIVE_URI,
		stateMachines: 'State Machine 1',
		artboard: `dWeb_${cityCode}`,
		autoplay: true,
	});

	useLayoutEffect(() => {
		setRiveExperienceNames(rive, cityCode, strings);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cityCode, rive]);

	const handleClose = () => {
		onClose?.();
	};

	return (
		<div
			className={cx(
				dialogPopupContainer,
				isVisible ? dialogPopupVisible : dialogPopupHidden,
			)}
			role='document'
		>
			<button
				className={dialogCloseButton}
				onClick={handleClose}
				aria-label='Close popup'
			>
				<CloseIcon
					width={16}
					height={16}
					strokeWidth={2}
					color='#ffffff'
				/>
			</button>

			<div className={dialogGradientTopSection}>
				<div className={dialogFlexDisplay}>
					<div className={dialogPopupContent}>
						<DiscountTag variant={{ variant: 'dialog' }} />
						<Text
							as='h1'
							className={textTitleStyle}
							textStyle={'display.regular'}
							color={'core.candy.700'}
						>
							{strings.formatString(
								strings.DROPS.TITLE,
								CITY_WISE_LABELS?.[
									cityCode as keyof typeof CITY_WISE_LABELS
								]?.price ?? DEFAULT_PRICE,
							)}
						</Text>
						<Text
							as='p'
							className={css({ marginTop: '4px' })}
							textStyle={'para.medium'}
							color={'semantic.text.grey.2'}
						>
							{strings.formatString(
								strings.DROPS.SUBTITLE,
								CITY_WISE_LABELS?.[
									cityCode as keyof typeof CITY_WISE_LABELS
								]?.city ?? '',
							)}
						</Text>
						<DownloadAppNudge isExitIntent cityCode={cityCode} />
					</div>
					<div className={dialogRiveContainer}>
						<Conditional if={!isLoading && !isError}>
							<RiveComponent />
						</Conditional>
					</div>
				</div>
			</div>
			<Image
				url={DROPS_IMAGE_URLS.DWEB_RIGHT_SECTION_BG}
				alt='Drops Web Banner Section BG'
				width={560}
				height={376}
				className={DWEB_RIGHT_SECTION_BG}
			/>
			<div className={DWEB_LEFT_BOTTOM_SECTION_BG} />
		</div>
	);
};

export default ExitIntentDialogContent;
