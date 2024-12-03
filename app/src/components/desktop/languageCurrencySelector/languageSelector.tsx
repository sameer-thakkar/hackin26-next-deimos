'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { TLanguage, TLanguages } from 'app/src/api/language';
import { setLanguageCookie } from 'app/src/utils/cookie';
import { getLanguageUrl } from 'app/src/utils/language';
import { useAtomValue, useSetAtom } from 'jotai';

import { languageAtom } from 'State/atoms/language';
import { pageUrlSlugsAtom } from 'State/atoms/pageUrlSlugs';

import { LANGUAGE_SORT_ORDER } from 'Constants/constants';

import { anchorTag, languagePickerItem } from './styles';

type TProps = {
	host: string;
	languages: TLanguages;
	languageCode: string;
	onLanguageChange: () => void;
};

const LanguageSelector = ({
	host,
	languages,
	languageCode,
	onLanguageChange,
}: TProps) => {
	const router = useRouter();

	const path = usePathname() as string;
	const queryString = useSearchParams()?.toString() || '';
	const urlSlugsLanguageMap = useAtomValue(pageUrlSlugsAtom);

	const setLanguageAtom = useSetAtom(languageAtom);

	const onLanguageItemClick = ({ code }: { code: string }) => {
		if (code !== languageCode) {
			const langauge = languages.find(
				lang => lang.code === code,
			) as TLanguage;
			setLanguageAtom(langauge);
			setLanguageCookie({
				value: code,
				host,
			});
			router.push(
				getLanguageUrl({
					queryString,
					path,
					urlSlugsLanguageMap,
					newLanguageCode: code,
					currentLanguage: languageCode,
				}),
			);
		}

		onLanguageChange();
	};

	languages.sort(
		(aL, bL) =>
			LANGUAGE_SORT_ORDER.indexOf(aL.code) -
			LANGUAGE_SORT_ORDER.indexOf(bL.code),
	);

	return languages.map(language => {
		const { code, displayName } = language;

		return (
			<div
				className={languagePickerItem({
					isActive: code === languageCode,
				})}
				key={code}
				data-qa-marker={`language-${code}`}
			>
				<Link
					onClick={event => {
						event.preventDefault();
						event.stopPropagation();
						onLanguageItemClick({ code });
					}}
					href={getLanguageUrl({
						queryString,
						path,
						urlSlugsLanguageMap,
						newLanguageCode: code,
						currentLanguage: languageCode,
					})}
					className={anchorTag}
				>
					{displayName}
				</Link>
			</div>
		);
	});
};

export default LanguageSelector;
