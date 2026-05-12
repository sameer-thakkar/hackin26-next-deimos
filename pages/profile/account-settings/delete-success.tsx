import React, { useCallback } from 'react';
import { useRouter } from 'next/router';
import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const DeleteSuccess = () => {
	const router = useRouter();
	const intl = useIntlAdapter();
	const onOkayCtaClicked = useCallback(() => {
		router.push('/profile');
	}, [router]);
	return (
		<div className={container}>
			<div className={successfulHeadingText}>
				{intl.t('REQUEST_SUCCESSFUL')}
			</div>
			<div className={thankYouText}>
				{intl.t('THANK_HEADING_YOU_FOR')}
			</div>
			<div className={thankYouText}>
				{intl.t('ACCOUNT_BE_DAYS_DELETED')}
			</div>
			<Button
				as={'button'}
				size='medium'
				variant='primary'
				state={'default'}
				primaryText={intl.t('GOT_IT')}
				btnType='black'
				className={okayCTA}
				onClick={onOkayCtaClicked}
			/>
		</div>
	);
};

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default DeleteSuccess;

const container = css({
	paddingLeft: '24px',
	paddingRight: '24px',
	marginTop: '32px',
});
const successfulHeadingText = css({
	textStyle: 'heading.large',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/500',
});
const thankYouText = css({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '16px',
	lineHeight: '20px',
});
const okayCTA = css({
	marginTop: '32px',
});
