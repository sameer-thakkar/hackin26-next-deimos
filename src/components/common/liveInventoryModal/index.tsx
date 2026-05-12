import Image from 'next/image';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import GenericDrawer, { ContentWrapper } from 'Containers/mobile/genericDrawer';

import SlimModal, {
	ModalContainer,
	ModalWrapper,
} from 'Components/desktop/genericSlimModal';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { EMPTY_STATE_IMAGS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Layout = styled.div`
	${ModalWrapper} {
		background-color: ${colors.WHITE};
		padding: 1.5rem;
	}
	${ModalContainer} {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	${ContentWrapper} {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
`;

const ContentContainer = styled.div<{ $isMobile: boolean }>`
	display: flex;
	flex-direction: column;
	gap: ${({ $isMobile }) => ($isMobile ? '0.25rem' : '0.5rem')};
	align-items: center;
`;

const Heading = styled.h1<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY['44']};
`;

const Details = styled.article`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	color: ${colors.GREY['66']};
`;

const TextLayout = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.25rem;
	margin-top: 1rem;
`;

const drawerContainerStyles = css`
	z-index: 1001;
	padding: 1.5rem;
	padding-top: 1rem;
	background-color: ${colors.WHITE};
	border-radius: 20px 20px 0px 0px;
`;

export const LiveInventoryModal = ({
	isMobile = false,
	onClick,
	onClose,
}: {
	isMobile?: boolean;
	onClick: () => void;
	onClose?: () => void;
}) => {
	const intl = useIntlAdapter();
	const Modal = isMobile ? GenericDrawer : SlimModal;

	const clickHandler = () => {
		trackEvent({
			eventName: 'Error Popup CTA Clicked',
			'CTA Type': 'Book another slot',
		});
		onClick();
	};

	return (
		<Layout>
			<Modal
				onClose={onClose}
				{...(isMobile && {
					$containerStyles: drawerContainerStyles,
				})}
			>
				<ContentContainer $isMobile={isMobile}>
					<Image
						src={EMPTY_STATE_IMAGS.LIVE_INVENTORY}
						alt='Live inventory illustration'
						width={300}
						height={180}
					/>
					<TextLayout>
						<Heading $isMobile={isMobile}>
							{intl.t('LIVE_INVENTORY.SLOT_UNAVAILABLE')}
						</Heading>
						<Details>
							{intl.t('LIVE_INVENTORY.DIFFERENT_SLOT')}
						</Details>
					</TextLayout>
				</ContentContainer>
				<Button
					size='medium'
					color='purps'
					variant='primary'
					text={intl.t('LIVE_INVENTORY.CTA')}
					onClick={clickHandler}
				/>
			</Modal>
		</Layout>
	);
};
