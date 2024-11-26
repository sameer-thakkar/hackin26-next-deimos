import React, { useCallback } from 'react';
import { useRouter } from 'next/router';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';
import { SystemStyleObject } from '@headout/pixie/types';

import { strings } from 'Constants/strings';

const DeleteSuccess = () => {
	const router = useRouter();
	const onOkayCtaClicked = useCallback(() => {
		router.push('/profile');
	}, [router]);
	return (
		<div className={container}>
			<div className={successfulHeadingText}>
				{strings.REQUEST_SUCCESSFUL}
			</div>
			<div className={thankYouText}>{strings.THANK_HEADING_YOU_FOR}</div>
			<div className={thankYouText}>
				{strings.ACCOUNT_BE_DAYS_DELETED}
			</div>
			<div className={thankYouText}>{strings.PLEASE_NOTE_USING_SIGN}</div>
			<Button
				as={'button'}
				size='medium'
				variant='primary'
				state={'default'}
				primaryText={strings.OKAY}
				btnType='black'
				className={okayCTA}
				onClick={onOkayCtaClicked}
			/>
		</div>
	);
};
export default DeleteSuccess;
const container = css({
	paddingLeft: '24px',
	paddingRight: '24px',
	marginTop: '32px',
});
const successfulHeadingText = css({
	textStyle: 'Semantics/Heading/Large',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/500',
});
const thankYouText = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '16px',
	lineHeight: '20px',
});
const okayCTA = css({
	marginTop: '32px',
});
