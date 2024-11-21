'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TLanguage } from 'app/src/api/language';
import { signOut, type TUser } from 'app/src/api/user';
import { useAtomValue, useSetAtom } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LinkWrapper from 'Components/common/linkWrapper';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { appAtom } from 'State/atoms/app';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { domainAtom } from 'State/atoms/domain';
import { languageAtom } from 'State/atoms/language';
import { userAtom } from 'State/atoms/user';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { trackEvent } from 'Utils/analytics';
import { convertibleFormatPrice, truncateWithEllipsis } from 'Utils/gen';
import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import { getRandomImage } from 'Utils/reviewUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	PAGE_TYPE,
	PROFILE_PAGE_TAB,
	UserProfileTypes,
} from 'Constants/constants';

import {
	accountItem,
	accountItems,
	creditsWrapper,
	userBoxWrapper,
	userDetailsWrapper,
	userEmail,
	userImageLarge,
	userInfoWrapper,
	userName,
	userNameEmailWrapper,
	userPopup,
} from './styles';

type TProps = {
	host: string;
};

const HeaderUserBox = ({ host }: TProps) => {
	const router = useRouter();
	const dictionary = useAtomValue(dictionaryAtom);
	const { currentPage } = useAtomValue(appAtom);
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;
	const user = useAtomValue(userAtom) as TUser;
	const {
		login: { showWrapper },
	} = useAtomValue(domainAtom) as TDomainConfig;
	const setUserAtom = useSetAtom(userAtom);

	const userBoxWrapperRef = useRef<HTMLDivElement | null>(null);
	const [showUserInfo, setShowUserInfo] = useState(false);

	useCaptureClickOutside(userBoxWrapperRef, () => {
		setShowUserInfo(false);
	});

	const handleSignOut = async () => {
		await signOut({ userProfileType: user.userProfileType });
		setUserAtom(null);

		if (
			currentPage === PAGE_TYPE.ACCOUNT ||
			currentPage === PAGE_TYPE.ORDER_STATUS
		) {
			router.replace('/');
		}
	};

	const handleUserInfoDropdown = () => {
		setShowUserInfo(!showUserInfo);
		trackEvent({
			eventName: ANALYTICS_EVENTS.USER_PROFILE.ICON_CLICKED,
		});
	};

	const getUserImage = () => {
		const { name, imageUrl } = user;

		return (
			<div className='user-image'>
				<Image alt={name} src={imageUrl ?? getRandomImage(name)} />
			</div>
		);
	};

	const getUserCreditsSection = () => {
		const formattedWalletAmount = convertibleFormatPrice(user);

		return (
			<>
				<div className='label'>
					<LSpan>{dictionary.UPP_TABS.CREDITS}</LSpan>
				</div>
				<div className='wallet-amount'>
					<span>{formattedWalletAmount}</span>
				</div>
			</>
		);
	};

	const { name, email, userProfileType, affiliateDetails } = user;
	const { markUpEnabled } = affiliateDetails ?? {};

	const langURLPrefix = lang && lang !== 'en' ? `/${lang}` : '';
	const isWhitelabel =
		isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');

	return (
		<div className={userBoxWrapper} ref={userBoxWrapperRef}>
			<Conditional if={showWrapper}>
				<div
					className='header-user-wrapper'
					onClick={handleUserInfoDropdown}
				>
					<div className={userInfoWrapper}>{getUserImage()}</div>
					<div
						className={userPopup({
							hovered: showUserInfo,
						})}
					>
						<div className={userDetailsWrapper}>
							<div className={userImageLarge}>
								{getUserImage()}
							</div>
							<div className={userNameEmailWrapper}>
								<div className={userName}>
									<span>{name}</span>
								</div>
								<div className={userEmail}>
									<span>
										{truncateWithEllipsis({
											text: email,
											limit: 21,
										})}
									</span>
								</div>
							</div>
						</div>
						<div className={accountItems}>
							<Conditional
								if={
									markUpEnabled &&
									userProfileType ===
										UserProfileTypes.DISTRIBUTION_PARTNER
								}
							>
								<Link
									href={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.PRICE_MARKUP}/`}
									prefetch={false}
									className={cx(accountItem, 'item-link')}
									rel='nofollow'
								>
									<div className='label'>
										<LSpan>
											{dictionary.UPP_TABS.PRICE_MARKUP}
										</LSpan>
									</div>
								</Link>
							</Conditional>
							<Conditional if={!isWhitelabel}>
								<Link
									href={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.BOOKING}`}
									prefetch={false}
									className={cx(accountItem, 'item-link')}
									rel='nofollow'
								>
									<div className='label'>
										<LSpan>
											{dictionary.UPP_TABS.RESERVATIONS}
										</LSpan>
									</div>
								</Link>
							</Conditional>

							<Conditional
								if={
									userProfileType !==
									UserProfileTypes.DISTRIBUTION_PARTNER
								}
							>
								<div
									className={cx(
										creditsWrapper({
											isWhitelabel: !!isWhitelabel,
										}),
										accountItem,
										'wallet-wrapper',
									)}
								>
									{isWhitelabel ? (
										<>{getUserCreditsSection()}</>
									) : (
										<LinkWrapper
											href={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.CREDITS}`}
											url={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.CREDITS}`}
											className={'item-link'}
											linkProps={{ rel: 'nofollow' }}
										>
											{getUserCreditsSection()}
										</LinkWrapper>
									)}
								</div>
							</Conditional>
							<div
								className={cx(accountItem, 'sign-out-wrapper')}
								onClick={handleSignOut}
							>
								<div className='label'>
									<LSpan>
										{dictionary.UPP_TABS.SIGN_OUT}
									</LSpan>
								</div>
							</div>
						</div>
					</div>
				</div>
			</Conditional>
		</div>
	);
};

export default HeaderUserBox;
