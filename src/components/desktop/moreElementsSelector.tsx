import React from 'react';

import { ListItem, UIList } from 'Containers/desktop/languageSelector';

import { strings } from 'Constants/strings';

const MoreElementsSelector = ({
    lang
}: any) => {
	const moreElementsSection = [
		{
			label: 'AFFILIATE_LOGIN',
			url: `${lang ? `/${lang}` : ''}/affiliates/login`,
		},
		{
			label: 'BLOG',
			url: '/blog',
		},
		{
			label: 'PARTNER',
			url: 'https://partner.headout.com/affiliate-partner',
		},
		{
			label: 'ABOUT_US',
			url: `/about-us`,
		},
		{
			label: 'DOWNLOAD_APP',
			url: `${lang ? `/${lang}` : ''}/app`,
		},
	];
	return (
		<UIList>
			{moreElementsSection.map(({ url, label }) => (
				<ListItem key={label}>
					<a href={url} className='block core-language-link'>
						<span className='text-element'>
							{strings.HEADER.MORE_ELEMENTS_SECTION[label]}
						</span>
					</a>
				</ListItem>
			))}
		</UIList>
	);
};

export default MoreElementsSelector;
