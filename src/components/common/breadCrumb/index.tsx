import React, { useCallback, useMemo } from 'react';
import Link from 'next/link';

import { Breadcrumb } from '@headout/eevee';

import { sendCoralogixLog } from 'Utils/coralogix/log';

import type { IBreadCrumbProps } from './interface';

const BreadCrumb = ({
	linkTexts,
	linkUrls,
	linkTypes,
	trackNavigationBreadcrumbsClick,
	bgTheme = 'light',
	scrollable = false,
	target = '_self',
	isMobile,
}: IBreadCrumbProps) => {
	useBreadcrumbValidationLogger(linkTexts, linkUrls, linkTypes);

	const handleClick = useCallback(
		(index: number) => () => {
			if (linkTypes?.[index] && trackNavigationBreadcrumbsClick) {
				trackNavigationBreadcrumbsClick(linkTypes[index]);
			}
		},
		[linkTypes, trackNavigationBreadcrumbsClick],
	);

	return (
		<Breadcrumb.Root
			size={isMobile ? 'sm' : 'lg'}
			bgTheme={bgTheme}
			scrollable={scrollable || isMobile}
			target={target}
			itemAs={Link}
		>
			{linkTexts.map((text, index) => (
				<Breadcrumb.Item
					key={`${index}-${text}`}
					text={text}
					href={linkUrls[index]}
					selected={index === linkTexts.length - 1}
					{...(trackNavigationBreadcrumbsClick && {
						onClick: handleClick(index),
					})}
				/>
			))}
		</Breadcrumb.Root>
	);
};

export default BreadCrumb;

const useBreadcrumbValidationLogger = (
	linkTexts: string[],
	linkUrls: string[],
	linkTypes?: string[],
) => {
	useMemo(() => {
		const validationErrors: string[] = [];
		const metaData = {
			linkTextsLength: linkTexts.length,
			linkUrlsLength: linkUrls.length,
			linkTypesLength: linkTypes?.length,
			linkTexts,
			linkUrls,
			linkTypes,
		};

		if (linkTexts.length !== linkUrls.length) {
			validationErrors.push('linkTexts and linkUrls length mismatch');
		}

		if (linkTypes && linkTypes.length !== linkTexts.length) {
			validationErrors.push('linkTypes and linkTexts length mismatch');
		}

		if (validationErrors.length > 0) {
			sendCoralogixLog({
				title: 'BreadCrumb Validation Errors',
				severity: 'WARNING',
				methodName: 'BreadCrumb',
				metaData: {
					...metaData,
					validationErrors,
				},
				category: 'UI_COMPONENT_ERROR',
			});
		}
	}, [linkTexts, linkUrls, linkTypes]);
};
