import React from 'react';
import DOMPurify from 'isomorphic-dompurify';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

export const AdditionalInformation = ({
	additionalInformation,
}: {
	additionalInformation: string;
}) => {
	return (
		<Box
			data-testid='qaid-additional-information'
			className={styles.container}
			dangerouslySetInnerHTML={{
				__html: DOMPurify.sanitize(additionalInformation, {
					ADD_ATTR: ['target'],
				}),
			}}
		/>
	);
};

const styles = {
	container: css({
		color: 'semantic.text.grey.3',
		fontSize: '14px',
		lineHeight: 'lh.20',
		fontWeight: 'font.weight.300',

		'& p': {
			mb: 'space.2',
		},
		'& span': {
			fontWeight: 'font.weight.300',
			fontSize: '14px',
			lineHeight: 'lh.20',
			color: 'semantic.text.grey.2',
		},
		'& b, & strong': {
			fontWeight: 'font.weight.600',
			fontSize: '14px',
		},
		'& a, & a > span': {
			fontWeight: 'font.weight.300',
			fontSize: '14px',
			lineHeight: 'lh.20',
			color: 'semantic.text.candy',
			textDecoration: 'underline',
			cursor: 'pointer',
		},
		'& ul': {
			padding: '0',
			margin: '0',
			listStylePosition: 'outside',
			listStyleType: 'square',
			listStyleImage: '',
			fontSize: '14px',

			'& li::marker': {
				fontSize: '10px',
			},
		},

		'& li': {
			marginLeft: 'space.16',
			marginRight: 'space.16',
			marginBottom: 'space.4',
		},

		'& li:has(ul)': {
			listStyleType: 'none', // Hide bullet if nested list exists
		},
	}),
};
