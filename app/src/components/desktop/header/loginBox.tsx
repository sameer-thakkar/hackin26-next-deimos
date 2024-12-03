'use client';

import React from 'react';
import type { TUser } from 'app/src/api/user';
import { useFetchUser } from 'app/src/hooks/useFetchUser';
import { useAtomValue, useSetAtom } from 'jotai';

import { Button } from '@headout/eevee';

import LoadingDots from 'Components/common/loadingDots';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { modalAtom } from 'State/atoms/modal';
import { userAtom } from 'State/atoms/user';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import HeaderUserBox from '../headerUserBox';

import { loadingDotsWrapper, logixBoxWrapper } from './styles';

type HeaderLoginProps = {
	host: string;
	secondaryButton?: boolean;
};

const HeaderLoginBox = ({ host, secondaryButton }: HeaderLoginProps) => {
	const user = useAtomValue(userAtom) as TUser;
	const { isFetchingUser } = useFetchUser();
	if (user) {
		return <HeaderUserBox host={host} />;
	}

	return !isFetchingUser ? (
		<div className={logixBoxWrapper} data-qa-marker={'login-button'}>
			<LoginButton secondaryButton={secondaryButton} />
		</div>
	) : (
		<div className={loadingDotsWrapper} data-qa-marker={'loading-dots'}>
			<LoadingDots />
		</div>
	);
};

const LoginButton = ({
	secondaryButton,
}: {
	secondaryButton: Parameters<typeof HeaderLoginBox>[0]['secondaryButton'];
}) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const modal = useAtomValue(modalAtom);
	const setModalAtom = useSetAtom(modalAtom);

	const handleSignInButtonClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
		setModalAtom({
			...modal,
			loginModalOpen: true,
		});
	};

	return (
		<Button
			as={'button'}
			size={'small'}
			variant={secondaryButton ? 'secondary' : 'primary'}
			btnType={'white'}
			state={'default'}
			primaryText={dictionary.CMN_SIGN_IN}
			onClick={handleSignInButtonClick}
			data-qa-marker='header-login-button'
			data-qa-id='header-login-button'
		/>
	);
};

export default HeaderLoginBox;
