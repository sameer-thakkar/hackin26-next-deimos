import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { checkIfStudentDiscountPage } from 'Utils/gen';
import { getHost } from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';
import { selectCityLookupContext } from 'Utils/zustandUtils';

import { changeLanguage } from 'Actions/language';

import { LANGUAGE_SORT_ORDER } from 'Constants/constants';
import { BLOCKED_QUERY_PARAMS } from 'Constants/url';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPickerItem = styled.div<{ $isActive: boolean }>`
	width: 100%;
	border-radius: 4px;
	height: 2rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}

	color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2} !important;

	background-color: ${({ $isActive }) => $isActive && colors.GREY.FLOATING};
	&:hover {
		background-color: ${colors.GREY_DS.G8};
	}
`;
const StyledAnchor = styled.a<{ $isActive: boolean }>`
	padding: 0.5rem;
	display: flex;
	flex-direction: row;
	justify-items: flex-start;
	gap: 8px;
	align-items: center;
	color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2} !important;
`;

const LanguageList = (props: any) => {
	const router = useRouter();
	const dispatch = useDispatch();
	const { cities, cityCodes } = useZStore(selectCityLookupContext);
	const { paramLang, languageCode, location, onAfterLanguageSelect } = props;
	const languageMap = useSelector(
		(state: any) => state?.languageStore?.languages ?? [],
	);
	const currentPage = useSelector((state: any) => state?.page?.currentPage);
	const host = useSelector(getHost);
	const categoriesStore = useSelector((state: any) => state?.categoriesStore);
	const collectionsStore = useSelector(
		(state: any) => state?.collectionsStore,
	);
	const productStore = useSelector((state: any) => state?.productStore);
	const pageData = getPageDataFromLocation(
		{
			categoriesStore,
			collectionsStore,
			productStore,
			languageStore: { languages: languageMap },
		},
		location,
		{
			cities,
			cityCodes,
		},
	);
	const urlSlugsLanguageMap = pageData?.urlSlugs;
	const supportedLanguages = pageData?.supportedLanguages;

	const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);

	const onLanguageItemClick = ({ isFallback, languageCode, url }: any) => {
		onAfterLanguageSelect?.();

		dispatch(
			changeLanguage({
				code: languageCode,
			}),
		);

		if (isFallback) router.push(url);
	};

	const replaceLanguagePrefix = (
		pathWithSearch: string,
		from: string,
		to = '',
	) => {
		const updatedPath = pathWithSearch.replace(
			new RegExp(`^/${from}(?=/|$)`),
			to,
		);

		return updatedPath || '/';
	};

	// @ts-expect-error TS(7006): Parameter 'code' implicitly has an 'any' type.
	const getLanguageUrl = (paramLang = 'en', code) => {
		const url = new URL('https://' + host + location?.asPath);

		BLOCKED_QUERY_PARAMS.forEach(q => url.searchParams.delete(q));
		url.searchParams.delete('lang');

		if (urlSlugsLanguageMap) {
			const urlSlug = urlSlugsLanguageMap?.[getApiString(code)];
			if (urlSlug) {
				return urlSlug + url.search;
			}
		}

		const pathWithSearch = url.pathname + url.search;
		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (code === 'en') {
			if (paramLang !== 'en') {
				return replaceLanguagePrefix(pathWithSearch, paramLang);
			}

			if (pathHasEnglishLangToken) {
				return replaceLanguagePrefix(pathWithSearch, 'en');
			}

			return pathWithSearch;
		}

		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${pathWithSearch}`;
		}

		return replaceLanguagePrefix(pathWithSearch, paramLang, `/${code}`);
	};

	const sortedLanguageMap = [...languageMap].sort(
		(aL: any, bL: any) =>
			LANGUAGE_SORT_ORDER.indexOf(aL.code) -
			LANGUAGE_SORT_ORDER.indexOf(bL.code),
	);

	const filteredLanguageMap = sortedLanguageMap.filter((language: any) =>
		LANGUAGE_SORT_ORDER.includes(language.code),
	);

	return filteredLanguageMap.map((language: any) => {
		const { code, displayName } = language;
		// When `supportedLanguages` is missing (e.g. collections/cities sitemap),
		// `?.includes` is undefined → treat as fallback so we `router.push` after
		// closing the dropdown. Anchors alone can fail once the picker unmounts.
		// Collections/cities sitemap used to match `checkIfSitemapPage` and forced
		// `isFallback` false, which broke language changes on those routes.
		const isFallback = !isStudentDiscountPage
			? !supportedLanguages?.includes(code?.toUpperCase?.())
			: false;
		const url = getLanguageUrl(paramLang, code);

		return (
			<StyledPickerItem
				onClick={() =>
					onLanguageItemClick({
						isFallback,
						url,
						languageCode: code,
					})
				}
				key={code}
				$isActive={code === languageCode}
			>
				<StyledAnchor
					href={isFallback ? undefined : url}
					as={isFallback ? 'div' : 'a'}
					className='core-language-link block'
					$isActive={code === languageCode}
				>
					{displayName}
				</StyledAnchor>
			</StyledPickerItem>
		);
	});
};

export default LanguageList;
