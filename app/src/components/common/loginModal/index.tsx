'use client';

import React, { useState } from 'react';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TUser } from 'app/src/api/user';
import { useAtomValue, useSetAtom } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';

import { CloseSvg } from 'Assets/svg/alert/CloseSvg';

import { appAtom } from 'State/atoms/app';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { domainAtom } from 'State/atoms/domain';
import { modalAtom } from 'State/atoms/modal';
import { userAtom } from 'State/atoms/user';

import EmailLoginBox from './emailLoginBox';
import LoginEmailSent from './loginEmailSent';
import LoginWrapper from './loginWrapper';
import { loginModalWrapper } from './styles';

type TProps = {
	host: string;
};

const LoginModal = ({ host }: TProps) => {
	const {
		login: { showGoogleLoginButton, showAppleLoginButton },
	} = useAtomValue(domainAtom) as TDomainConfig;
	const { isMobile } = useAtomValue(appAtom);
	const user = useAtomValue(userAtom);
	const dictionary = useAtomValue(dictionaryAtom);
	const modal = useAtomValue(modalAtom);

	const setModalAtom = useSetAtom(modalAtom);
	const setUserAtom = useSetAtom(userAtom);

	const { loginModalOpen: isOpen } = modal;

	const [email, setEmail] = useState('');

	const onOutsideClick = (e: any) => {
		if (String(e.target.className).includes('core-modal-container')) {
			triggerClose();
		}
	};

	const onSend = (email: string) => setEmail(email);

	const onSuccess = (user: TUser) => {
		setUserAtom(user);
		triggerClose();
	};

	const onFailure = () => {
		triggerClose();
	};

	const getLoginModalContent = () => (
		<>
			<LH2 className='login-modal-title'>
				{dictionary.LOGIN_MODAL.TITLE}
			</LH2>
			<LP className='login-modal-subtitle'>
				{dictionary.LOGIN_MODAL.SUBTITLE}
			</LP>
			<LoginWrapper
				user={user}
				showGoogleLogin={showGoogleLoginButton}
				showAppleLogin={showAppleLoginButton}
				hideEmailButton
				addDivider
				onSuccess={onSuccess}
				onFailure={onFailure}
			/>
			<EmailLoginBox host={host} onSend={onSend} />
		</>
	);

	const triggerClose = () => {
		setEmail('');
		setModalAtom({
			...modal,
			loginModalOpen: false,
		});
	};

	if (!isOpen || user) {
		return null;
	}

	return (
		<div
			className={cx(
				loginModalWrapper,
				'login-modal-wrapper',
				isMobile && 'expanded-modal',
			)}
			onClick={onOutsideClick}
		>
			<Modal open={isOpen}>
				<div className='login-modal' data-qa-marker='login-modal'>
					<div className='login-modal-exit' onClick={triggerClose}>
						<CloseSvg />
					</div>
					{email ? (
						<>
							<LoginEmailSent email={email} />

							<Conditional if={isMobile}>
								<button
									className='continue-browsing'
									onClick={triggerClose}
									data-qa-marker='continue-browsing'
								>
									<LSpan>
										{
											dictionary.LOGIN_MODAL
												.CONTINUE_BROWSING
										}
									</LSpan>
								</button>
							</Conditional>
						</>
					) : (
						getLoginModalContent()
					)}
				</div>
			</Modal>
		</div>
	);
};

export default LoginModal;
