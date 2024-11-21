'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useFetchUser } from 'app/src/hooks/useFetchUser';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { AccountSvg, CollectionsGridSvg, ExploreSvg } from 'Assets/svg/footer';

import { appAtom } from 'State/atoms/app';
import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import { userAtom } from 'State/atoms/user';
import type { TCities } from 'Api/city';
import type { TLanguage } from 'Api/language';
import { getCitiesMap } from 'ServerUtils/city';
import { getRandomImage } from 'Utils/reviewUtils';
import { getWebPathString } from 'Utils/urlUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

import {
	accountTab,
	categoriesTab,
	elementText,
	feedTab,
	footerElementText,
	icon,
	imageContainer,
	stickyFooterWrapper,
	tile,
	userImage,
} from './styles';

type TProps = {
	cities: TCities;
};

const StickyFooter = ({ cities }: TProps) => {
	const pathname = usePathname() as string;
	const dictionary = useAtomValue(dictionaryAtom);
	const { cityCode } = useAtomValue(appAtom);
	const { code: languageCode } = useAtomValue(languageAtom) as TLanguage;
	const user = useAtomValue(userAtom);

	const citiesMap = getCitiesMap(cities);
	const isGlobalCityCode = cityCode === GLOBAL_CITY_CODE;

	const initialInnerHeight = useRef<number | null>(null);
	const initialInnerWidth = useRef<number | null>(null);

	const [hideFooter, setHideFooter] = useState(false);
	const [activeTab, setActiveTab] = useState<
		'feed' | 'categories' | 'account'
	>('feed');

	const toggleFooterVisiblity = () => {
		if (!initialInnerHeight.current || !initialInnerWidth.current) return;

		const hasOrientationChanged =
			window.innerHeight === initialInnerWidth.current;
		const hasKeyboardOpened =
			window.innerHeight < initialInnerHeight.current;

		if (hasKeyboardOpened && !hasOrientationChanged) {
			setHideFooter(true);
		} else {
			setHideFooter(false);
		}
	};

	const getClickUrl = (pageType: any) => {
		if (!isGlobalCityCode && pageType === 'city') {
			const urlSlugs = citiesMap?.[cityCode]?.urlSlugs;
			return urlSlugs?.[languageCode.toUpperCase()] || urlSlugs?.['EN'];
		}
		if (pageType === 'categories') {
			return `${languageCode ? `/${languageCode}` : ''}/${pageType}/${
				getWebPathString(isGlobalCityCode ? '' : cityCode) || ''
			}`;
		}
		return `${
			languageCode ? `/${languageCode}/${pageType}` : `/${pageType}`
		}`;
	};

	const getUserImage = () => {
		const { name, imageUrl } = user || {};
		return (
			<div className={imageContainer}>
				<div className={userImage}>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						alt={name}
						src={imageUrl ?? getRandomImage(name || '')}
					/>
				</div>
			</div>
		);
	};

	const switchActiveTab = (tab: typeof activeTab) => {
		setActiveTab(tab);
	};

	const updateActiveTab = useCallback(() => {
		switch (true) {
			case pathname.includes('/categories'):
				setActiveTab('categories');
				break;
			case pathname.includes('/profile'):
				setActiveTab('account');
				break;
			default:
				setActiveTab('feed');
				break;
		}
	}, [pathname]);

	useFetchUser();

	useEffect(() => {
		initialInnerHeight.current = window.innerHeight;
		initialInnerWidth.current = window.innerWidth;
	}, []);

	useEffect(() => {
		window?.addEventListener('resize', toggleFooterVisiblity);

		return () => {
			window?.removeEventListener('resize', toggleFooterVisiblity);
		};
	}, []);

	useEffect(() => {
		updateActiveTab();
	}, [updateActiveTab]);

	const isUserLoggedIn = Boolean(user);
	return (
		<div
			className={cx(
				stickyFooterWrapper,
				'sticky-footer',
				hideFooter ? 'hidden' : '',
			)}
		>
			<a
				href={getClickUrl(!isGlobalCityCode ? 'city' : '')}
				className={cx(
					tile({ isActive: activeTab === 'feed' }),
					feedTab({ isActive: activeTab === 'feed' }),
				)}
				onClick={() => switchActiveTab('feed')}
			>
				<>
					<div className={icon}>
						<ExploreSvg />
					</div>
					<div className={footerElementText}>
						<LSpan
							className={elementText({
								isActive: activeTab === 'feed',
							})}
						>
							{dictionary.STICKY_FOOTER.HEADING.EXPLORE}
						</LSpan>
					</div>
				</>
			</a>
			<button
				className={cx(
					tile({ isActive: activeTab === 'categories' }),
					categoriesTab({ isActive: activeTab === 'categories' }),
				)}
				onClick={() => {
					switchActiveTab('categories');
					window.location.href = getClickUrl('categories');
				}}
			>
				<div className={icon}>
					<CollectionsGridSvg />
				</div>
				<div className={footerElementText}>
					<LSpan
						className={elementText({
							isActive: activeTab === 'categories',
						})}
					>
						{dictionary.STICKY_FOOTER.HEADING.CATEGORIES}
					</LSpan>
				</div>
			</button>
			<a
				href={`${languageCode ? `/${languageCode}` : ''}/profile`}
				className={cx(
					tile({ isActive: activeTab === 'account' }),
					accountTab({ isActive: activeTab === 'account' }),
				)}
				onClick={() => switchActiveTab('account')}
			>
				<>
					{isUserLoggedIn ? (
						<>{getUserImage()}</>
					) : (
						<div className={icon}>
							<AccountSvg />
						</div>
					)}
					<div className={footerElementText}>
						<LSpan
							className={elementText({
								isActive: activeTab === 'account',
							})}
						>
							{dictionary.STICKY_FOOTER.HEADING.ACCOUNT}
						</LSpan>
					</div>
				</>
			</a>
		</div>
	);
};

export default StickyFooter;
