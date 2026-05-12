import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Modal from 'Components/common/modal';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CASHBACK_LOTTIE_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CashbackModalWrapper = styled.div`
	.core-modal {
		&-container {
			background: rgba(0, 0, 0, 0.4);
			cursor: pointer;
		}

		&-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.5rem;

			.cashback-modal {
				width: 26.25rem;
			}
		}
	}
`;

const IconContainer = styled.div`
	padding: 2.5rem;
	display: flex;
	align-items: center;
	justify-content: center;
	background: ${colors.FADED_PALE};

	.cashback-lottie {
		height: 7.5rem;
		width: 7.5rem;
	}
`;

const InfoSection = styled.div`
	padding: 1.5rem;

	.cashback-header {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.cashback-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin-top: 0.75rem;
		margin-bottom: 2rem;
	}
`;

type CashbackModalProps = {
	showModal: boolean;
	cashback: string;
	closeModal: () => void;
};

const CashbackModal = ({
	showModal,
	cashback,
	closeModal,
}: CashbackModalProps) => {
	const intl = useIntlAdapter();
	const modalRef = useRef<HTMLDivElement | null>(null);
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);

	useCaptureClickOutside(modalRef, closeModal);

	useEffect(() => {
		if (!showModal || !lottieContainerRef.current) return;

		let animation: { destroy: () => void } | undefined;
		let isMounted = true;
		import(/* webpackChunkName: "lottie-web" */ 'lottie-web').then(
			lottie => {
				if (!isMounted || !lottieContainerRef.current) return;
				animation = lottie.default.loadAnimation({
					renderer: 'svg',
					loop: true,
					autoplay: true,
					path: CASHBACK_LOTTIE_URL,
					container: lottieContainerRef.current,
				});
			},
		);

		return () => {
			isMounted = false;
			animation?.destroy();
		};
	}, [showModal]);

	if (typeof document === 'undefined') return null;

	return createPortal(
		showModal ? (
			<CashbackModalWrapper>
				<Modal open={true}>
					<div className='cashback-modal' ref={modalRef}>
						<IconContainer>
							<div
								className='cashback-lottie'
								ref={lottieContainerRef}
							/>
						</IconContainer>

						<InfoSection>
							<LH2 className='cashback-header'>
								{intl.formatMessage(
									'GET_CASHBACK_HEADER',
									cashback,
								)}
							</LH2>

							<p className='cashback-text'>
								{intl.formatMessage(
									'BBC_CASHBACK_INFO',
									cashback,
								)}
							</p>

							<Button
								size='medium'
								text={intl.t('COMBO_UPSELL.OKAY')}
								color='purps'
								variant='primary'
								onClick={closeModal}
							/>
						</InfoSection>
					</div>
				</Modal>
			</CashbackModalWrapper>
		) : null,
		document.getElementById('modal-root') as HTMLDivElement,
	);
};

export default CashbackModal;
