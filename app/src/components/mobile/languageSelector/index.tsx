import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { TLanguage, TLanguages } from 'app/src/api/language';
import { setLanguageCookie } from 'app/src/utils/cookie';
import { getLanguageUrl } from 'app/src/utils/language';
import { formatString } from 'app/src/utils/strings';
import { useAtomValue, useSetAtom } from 'jotai';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import { pageUrlSlugsAtom } from 'State/atoms/pageUrlSlugs';
import { filterPredicateFactory } from 'Utils/gen';

import SelectorModal from '../selectorModal';

import {
	closeIcon,
	languageSelector,
	selectLangauge,
	selectorHeader,
} from './styles';

type TProps = {
	host: string;
	languages: TLanguages;
	deactivateModal?: (...args: any[]) => any;
};

const LanguageSelector = ({ host, languages, deactivateModal }: TProps) => {
	const router = useRouter();
	const path = usePathname() as string;
	const queryString = useSearchParams()?.toString() || '';
	const { code: currentLanguage } = useAtomValue(languageAtom) as TLanguage;
	const dictionary = useAtomValue(dictionaryAtom);
	const urlSlugsLanguageMap = useAtomValue(pageUrlSlugsAtom);

	const setLanguageAtom = useSetAtom(languageAtom);

	const getSelectionList = (currentLanguage: string) =>
		languages.map(language => ({
			selectionText: language.displayName,
			selectionCode: language.code,
			selectionLink: getLanguageUrl({
				currentLanguage,
				path,
				urlSlugsLanguageMap,
				queryString,
				newLanguageCode: language.code,
			}),
		}));

	const changeLanguage = (languageCode: string) => {
		if (currentLanguage !== languageCode) {
			const language = languages.find(lang => lang.code === languageCode);

			setLanguageAtom(language as TLanguage);
			setLanguageCookie({
				value: languageCode,
				host,
			});

			router.push(
				getLanguageUrl({
					currentLanguage,
					path,
					urlSlugsLanguageMap,
					queryString,
					newLanguageCode: languageCode,
				}),
			);
			notify.showConfirmation(
				formatString(
					dictionary.SELECTOR_MODAL.LANGUAGE_CHANGE,
					language?.displayName,
				),
				3000,
			);
		}
	};

	return (
		<div className={languageSelector}>
			<div className={selectorHeader}>
				<LSpan className={selectLangauge}>
					{dictionary.SELECT_LANGUAGE}
				</LSpan>
				<CloseIcon className={closeIcon} onClick={deactivateModal} />
			</div>
			<SelectorModal
				className='language-selector'
				selection={currentLanguage || 'en'}
				selectionList={getSelectionList(currentLanguage)}
				onSelectionChange={changeLanguage}
				filterPredicate={filterPredicateFactory()}
				deactivateModal={deactivateModal}
				useAnchorTag={true}
			/>
		</div>
	);
};

export default LanguageSelector;
