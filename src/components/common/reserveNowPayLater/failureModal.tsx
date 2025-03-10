import { useCallback } from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import SlimModal, { ModalWrapper } from 'Components/desktop/genericSlimModal';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { Close, FailedExclamation } from 'Assets/svg/rnpl';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const Layout = styled.div`
	${ModalWrapper} {
		background-color: ${colors.WHITE};
		padding: 2rem;
	}
`;

const buttonMwebLayout = css({
	padding: '1rem 1rem 0',
	boxShadow: '0px -1px 8px 0px rgba(17, 17, 17, 0.08)',
	margin: '0 -1rem',
});

const modalLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
	justifyContent: 'center',
});

export const ReserveNowPayLaterFailureModal = ({
	onClose,
	isMobile = false,
	isOpen = false,
}: {
	onClose: () => void;
	isMobile?: boolean;
	isOpen?: boolean;
}) => {
	useBodyScrollLock(!isMobile);
	const Modal = isMobile ? PopUpSlide : SlimModal;
	const mobileProps = {
		visible: isOpen,
		onClose,
		isSelectorModal: true,
		fullHeight: false,
		allowTouchEvents: true,
	};

	const desktopProps = {
		onClose,
		width: '25.4375rem',
	};

	const closeButton = useCallback(
		() => (
			<Button
				as='button'
				size='medium'
				primaryText={strings.RESERVE_NOW_PAY_LATER.GOT_IT}
				variant='primary'
				state='default'
				btnType='black'
				onClick={onClose}
			/>
		),
		[onClose],
	);

	const closeButtonMweb = (
		<div className={buttonMwebLayout}>{closeButton()}</div>
	);

	return (
		<Layout>
			<Modal {...(isMobile ? mobileProps : desktopProps)}>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.24',
						position: 'relative',
						padding: isMobile ? '2.0625rem 1rem 1.5rem' : '',
					})}
				>
					<div className={modalLayout}>
						<div className={css({ alignSelf: 'center' })}>
							<FailedExclamation />
						</div>
						<div
							className={css({
								display: 'flex',
								flexDirection: 'column',
								gap: 'space.4',
								alignItems: 'center',
							})}
						>
							<div
								className={css({
									textStyle: 'Semantics/Heading/Regular',
									color: 'rgba(34, 34, 34, 1)',
									textAlign: 'center',
								})}
							>
								{strings.RESERVE_NOW_PAY_LATER.UNAVAILABLE}
							</div>
							<div
								className={css({
									textStyle: 'Semantics/Para/Regular',
									color: 'rgba(68, 68, 68, 1)',
									textAlign: 'center',

									'& strong': {
										textStyle:
											'Semantics/Subheading/Regular',
									},
								})}
							>
								<DangerousHTML
									html={
										strings.RESERVE_NOW_PAY_LATER
											.UNAVAILABLE_DESC
									}
								/>
							</div>
						</div>
					</div>
					{isMobile ? closeButtonMweb : closeButton()}
					<Conditional if={!isMobile}>
						<button
							onClick={onClose}
							className={css({
								position: 'absolute',
								right: '-space.16',
								top: '-space.16',
							})}
						>
							<Close />
						</button>
					</Conditional>
				</div>
			</Modal>
		</Layout>
	);
};
