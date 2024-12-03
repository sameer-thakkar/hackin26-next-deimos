'use client';

import { useState } from 'react';
import type { TLanguage } from 'app/src/api/language';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import { AppIconSvg } from 'Assets/svg/header/AppIconSvg';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';

import DownloadAppSection from '../downloadAppSection';

import { downloadAppDropdownRecipe, dropdownContainer } from './styles';

const DownloadAppDropdown = () => {
	const dictionary = useAtomValue(dictionaryAtom);
	const { code: languageCode } = useAtomValue(languageAtom) as TLanguage;
	const [showAppDownloadDropdown, setShowAppDownloadDropdown] =
		useState(false);

	const { wrapper, container, text, icon } = downloadAppDropdownRecipe();

	const handleFocus = () => setShowAppDownloadDropdown(true);

	const handleBlur = () => setShowAppDownloadDropdown(false);

	return (
		<div className={wrapper} onMouseLeave={handleBlur}>
			<button
				className={container}
				onMouseEnter={handleFocus}
				tabIndex={0}
				aria-expanded={showAppDownloadDropdown}
				data-qa-marker='download-app-dropdown'
			>
				<AppIconSvg className={icon} />
				<span className={text}>{dictionary.CMN_DOWNLOAD_APP}</span>
			</button>

			<div
				className={cx(
					dropdownContainer,
					'full-width',
					'app-download-section',
					showAppDownloadDropdown ? 'show-app-section' : '',
				)}
			>
				<DownloadAppSection languageCode={languageCode} />
			</div>
		</div>
	);
};

export default DownloadAppDropdown;
