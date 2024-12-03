'use client';

import Link from 'next/link';
import type { TLanguage } from 'app/src/api/language';
import { useAtomValue } from 'jotai';

import { HelpIconMobileSvg } from 'Assets/svg/feedPage';
import { HelpIcon } from 'Assets/svg/header/HelpIcon';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { languageAtom } from 'State/atoms/language';
import { trackEvent } from 'Utils/analytics';

import { headerElementSection } from './styles';

type TProps = {
	isTransparentHeader?: boolean;
	isDarkPurpleBg?: boolean;
};

const HelpButton = ({ isTransparentHeader, isDarkPurpleBg }: TProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;
	const isWhiteLabelConfirmationPage = true;

	const headerElementSectionStyles = headerElementSection({
		whiteText: isTransparentHeader || isDarkPurpleBg,
	});

	if (isWhiteLabelConfirmationPage) {
		<a
			href='https://www.headout.com/help'
			target='_blank'
			rel='noreferrer'
			data-qa-marker='help-button'
			onClick={() =>
				trackEvent({
					eventName: 'Help Navbar Button Clicked',
				})
			}
		>
			<div className={headerElementSectionStyles.section}>
				<HelpIconMobileSvg
					stroke={
						isTransparentHeader || isDarkPurpleBg ? '#fff' : '#444'
					}
					className='helpIcon'
				/>
				<span className={headerElementSectionStyles.text}>
					{dictionary.CMN_CONTACT.help}
				</span>
			</div>
		</a>;
	}

	return (
		<Link
			href={`${lang !== 'en' ? `/${lang}` : ''}/help/`}
			passHref
			data-qa-marker='help-button'
			target='_blank'
			onClick={() =>
				trackEvent({
					eventName: 'Help Navbar Button Clicked',
				})
			}
		>
			<div className={headerElementSectionStyles.section}>
				<HelpIcon
					stroke={
						isTransparentHeader || isDarkPurpleBg ? '#fff' : '#444'
					}
					className='helpIcon'
				/>
				<span className={headerElementSectionStyles.text}>
					{dictionary.CMN_CONTACT.help}
				</span>
			</div>
		</Link>
	);
};

export default HelpButton;
