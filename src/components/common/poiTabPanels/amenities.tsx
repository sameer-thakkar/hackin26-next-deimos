import React, { useEffect, useRef, useState } from 'react';

import { Icon as EeveeIcon } from '@headout/eevee';
import Plus from '@headout/onix/web/ui/symbols/stroke/Plus';

import LinkCTA from 'Components/common/linkCTA';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useAppSelector } from 'Hooks/useAppSelector';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { LANG_ICON_ID_MAP, POI_ICON_MAP } from 'Constants/constants';

import colors from 'Static/typography/colors';

import Conditional from '../conditional';
import Image from '../image';
import LH3 from '../localizedTags/localizedHeading3';
import LP from '../localizedTags/localizedParagraph';
import Modal from '../modal';
import { ModalWrapper } from '../proTipsSection/styles';
import { plusIconStyles } from '../proTipsSection/tipsCard/styles';
import RenderOneOf from '../renderOneOf';

import {
	Card,
	Content,
	Header,
	Icon,
	StyledAmenitiesPanelContainer,
	StyledDrawerWrapper,
} from './styles';
import type { TAmenitiesCardProps, TAmenitiesPanelProps } from './types';

const AMENITIES_CARD_VARIANTS = {
	purps: {
		background: colors.PURPS_LEVEL[10],
		icon: {
			background: colors.PURPS,
		},
	},
	blue: {
		background: colors.LIGHT_BLUE,
		icon: {
			background: '#00AFD1',
		},
	},
};

const AmenitiesCard = ({
	iconUrl,
	label,
	variant,
	description,
	onClickMore,
	isActive,
	isPopupItem,
}: TAmenitiesCardProps) => {
	const intl = useIntlAdapter();
	const [isOverflowing, setIsOverflowing] = useState(false);
	const cardRef = useRef<HTMLDivElement | null>(null);
	useEffect(() => {
		const cardElement = cardRef.current;
		if (!cardElement) return;
		const isOverflowing =
			cardElement.scrollHeight > cardElement.clientHeight;
		setIsOverflowing(isOverflowing);
	}, [isActive]);

	const isMobile = !PlatformUtils.isDesktop();

	return (
		<Card $isPopupItem={isPopupItem}>
			<Header background={AMENITIES_CARD_VARIANTS[variant].background}>
				<Icon
					background={
						AMENITIES_CARD_VARIANTS[variant].icon.background
					}
				>
					<Image width={24} height={24} src={iconUrl} alt={label} />
				</Icon>
			</Header>
			<Content
				ref={cardRef}
				color={AMENITIES_CARD_VARIANTS[variant].icon.background}
			>
				<div className='content-container'>
					{label}
					<Conditional if={!isMobile}>
						<div className='description-container'>
							<p className='description'>{description}</p>
							{isOverflowing && (
								<div className='see-more-container'>
									<div className='content-fade' />
									<LinkCTA
										as='button'
										text={intl.t('SEE_MORE')}
										onClick={() => onClickMore?.()}
										trailingIcon={<EeveeIcon svg={Plus} />}
										size='medium'
										heavy={true}
										underline={false}
										className={plusIconStyles}
									/>
								</div>
							)}
						</div>
					</Conditional>

					<Conditional if={description && isMobile}>
						<LinkCTA
							as='button'
							text={intl.t('SEE_MORE')}
							onClick={() => onClickMore?.()}
							trailingIcon={<EeveeIcon svg={Plus} />}
							size='medium'
							heavy={true}
							className={plusIconStyles}
						/>
					</Conditional>
				</div>
			</Content>
		</Card>
	);
};

const AmenitiesPanel = ({
	data,
	variant = 'purps',
	isActive = false,
	isPopupItem = false,
}: TAmenitiesPanelProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const [modalOpenIndex, setModalOpenIndex] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState<boolean>(false);
	const lang: string = useAppSelector(state => getCurrentLanguageCode(state));

	const handleClose = () => {
		setModalOpen(false);
		setModalOpenIndex(null);
	};
	const handleOpen = (index: number) => {
		setModalOpen(true);
		setModalOpenIndex(index);
	};

	const langMap = LANG_ICON_ID_MAP[`${lang.toLowerCase()}LabelMap`];
	const cardData = data.slice(0, 10).map(item => ({
		...item,
		iconUrl: POI_ICON_MAP?.[langMap?.[item.label]] || POI_ICON_MAP.info,
	}));

	return (
		<StyledAmenitiesPanelContainer $isPopupItem={isPopupItem}>
			<div className='cards-container'>
				{cardData.map(
					({ iconUrl, label, customDescription }, index) => (
						<AmenitiesCard
							key={index}
							iconUrl={iconUrl}
							label={label}
							variant={variant}
							description={isPopupItem ? null : customDescription}
							onClickMore={() => handleOpen(index)}
							isActive={isActive}
							isPopupItem={isPopupItem}
						/>
					),
				)}
			</div>
			<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
				<PopUpSlide
					visible={modalOpen}
					allowTouchEvents
					isSelectorModal
					fullHeight={false}
					onClose={handleClose}
				>
					{modalOpenIndex !== null && (
						<StyledDrawerWrapper>
							<div className='popup-header'>
								<LH3>{cardData[modalOpenIndex].label}</LH3>
								<button onClick={handleClose}>
									<CloseIcon className='close-icon' />
								</button>
							</div>
							<div className='popup-body'>
								<LP className='popup-description'>
									{cardData[modalOpenIndex].customDescription}
								</LP>
							</div>
						</StyledDrawerWrapper>
					)}
				</PopUpSlide>
				<ModalWrapper onClick={handleClose}>
					<Modal onRequestClose={handleClose} open={modalOpen}>
						{modalOpenIndex !== null && (
							<div className='description-modal'>
								<div className='modal-header'>
									<LH3 className='amenities-heading'>
										{cardData[modalOpenIndex].label}
									</LH3>
									<button onClick={handleClose}>
										<CloseIcon className='close-icon' />
									</button>
								</div>
								<div className='modal-body'>
									<p className='modal-description description'>
										{
											cardData[modalOpenIndex]
												.customDescription
										}
									</p>
								</div>
							</div>
						)}
					</Modal>
				</ModalWrapper>
			</RenderOneOf>
		</StyledAmenitiesPanelContainer>
	);
};

export default AmenitiesPanel;
